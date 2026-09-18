/** Pure retry/outcome policy for customer CRM collection.
 *
 * Kept free of database, network and server-only imports so the rules that
 * decide whether we re-contact a customer's provider are testable in isolation.
 * Retries cover reads only. Nothing here may be reused to retry a send, publish
 * or spend.
 */

export const MAX_SYNC_ATTEMPTS = 3
export const SYNC_LEASE_MS = 20 * 60 * 1000
export const MIN_SYNC_INTERVAL_MS = 5 * 60 * 1000
const BASE_BACKOFF_MS = 60 * 1000

export type SyncJobState = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'

/** A failure we could not attribute to the provider is treated as terminal:
 * never retry against a customer's account without knowing why it failed.
 */
export const UNCLASSIFIED_FAILURE = 'credential_unavailable'

export function classifyProviderFailure(code: string | null, status?: number): { errorCode: string; retryable: boolean } {
  if (!code) return { errorCode: UNCLASSIFIED_FAILURE, retryable: false }
  const retryable = code === 'transport' || code === 'rate_limited' || code === 'pagination_changed' ||
    (code === 'provider' && (status ?? 0) >= 500)
  return { errorCode: code, retryable }
}

export function resolveJobOutcome(input: { usable: boolean; collected: boolean; retryable: boolean; attempts: number }): SyncJobState {
  // A revoked, replaced or archived authorization discards the result even when
  // collection succeeded; the read already happened and cannot be undone.
  if (!input.usable) return 'cancelled'
  if (input.collected) return 'succeeded'
  if (input.retryable && input.attempts < MAX_SYNC_ATTEMPTS) return 'queued'
  return 'failed'
}

/** Exponential backoff from the attempt just completed. Applied to every
 * outcome so a terminal row still carries a sane next-eligible time.
 *
 * Callers must apply this as an offset from the database clock. Job
 * eligibility and lease expiry are compared in the database, because an app
 * server and its database do not share a clock.
 */
export function backoffMs(attempts: number): number {
  if (!Number.isInteger(attempts) || attempts < 1) throw new Error('Attempt count must be a positive integer')
  return BASE_BACKOFF_MS * 2 ** Math.min(attempts - 1, MAX_SYNC_ATTEMPTS)
}

export function nextAvailableAt(attempts: number, now: Date): Date {
  return new Date(now.getTime() + backoffMs(attempts))
}

/** Owner-visible freshness. An old snapshot is stale evidence, not current
 * results; the caller must show the retrieval date either way.
 */
export function snapshotFreshness(fetchedAt: string, now: Date, staleAfterHours = 24) {
  const observed = Date.parse(fetchedAt)
  if (!Number.isFinite(observed)) return { ageHours: null, state: 'unknown' as const }
  const ageHours = (now.getTime() - observed) / 3600000
  if (ageHours < 0) return { ageHours: null, state: 'unknown' as const }
  return { ageHours, state: ageHours >= staleAfterHours ? ('stale' as const) : ('fresh' as const) }
}
