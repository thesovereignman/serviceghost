import 'server-only'
import { normalizeEmailAddress } from './address'
import { sendGuardedEmail, type GuardDeps, type GuardedMessage, type GuardResult } from './guard'
import { sendStaffAlertFallback, type StaffFallbackDeps, type StaffFallbackMessage, type StaffFallbackResult } from './staff-fallback'
import { staffAllowlist } from './staff'

/**
 * Internal staff alerts (campaign sg-internal-alerts, stream 'internal', sent
 * on sg-tx from tx.serviceghostmail.com) to the LEAD_NOTIFY_EMAIL allowlist.
 * They go through the guard like every other send. When SES or the guard
 * refuses or errors, exception K3-a lets this alert, and only this alert,
 * fall back to Resend for the same staff address (lib/email/staff-fallback.ts).
 *
 * Never a second copy (K3): no fallback when SES may already have the
 * message (an uncertain outcome) or when this lead was already alerted within
 * 24 hours (object_cooldown). The fallback subject names the SES refusal, so
 * an SES outage masked by the fallback still shows in the staff inbox.
 */

export interface StaffAlert {
  kind: 'new_lead'
  /** The lead id. */
  objectId: string
  subject: string
  text: string
  html?: string
  /** The lead's address, so staff can answer the lead directly. */
  replyTo?: string
}

export type StaffAlertOutcome = { to: 'staff'; via: 'ses' | 'resend' | 'none'; guard: GuardResult; fallback?: StaffFallbackResult }

/** The fallback subject: the SES refusal first, so a masked SES outage is visible. */
export function fallbackSubject(reason: string, subject: string): string {
  return `[SES refused: ${reason}] ${subject}`
}

export interface StaffAlertDeps {
  env?: NodeJS.ProcessEnv
  guard?: GuardDeps
  send?: (message: GuardedMessage, deps: GuardDeps) => Promise<GuardResult>
  fallback?: (message: StaffFallbackMessage, deps: StaffFallbackDeps) => Promise<StaffFallbackResult>
  fetch?: typeof fetch
}

/** Never throws; a failed alert must not fail the form submission (the lead is already saved). */
export async function sendStaffAlert(alert: StaffAlert, deps: StaffAlertDeps = {}): Promise<StaffAlertOutcome[]> {
  const env = deps.env ?? process.env
  const replyTo = alert.replyTo ? normalizeEmailAddress(alert.replyTo) ?? undefined : undefined
  const outcomes: StaffAlertOutcome[] = []
  for (const to of staffAllowlist(env)) {
    let guard: GuardResult
    try {
      guard = await (deps.send ?? sendGuardedEmail)({
        campaignId: 'sg-internal-alerts', kind: alert.kind, to, subject: alert.subject, text: alert.text, html: alert.html,
        objectId: alert.objectId, replyTo,
      }, { env, ...deps.guard })
    } catch {
      // The guard never throws, and it turns a transport throw into an
      // uncertain result itself, so a throw here happened before SES.
      guard = { ok: false, reason: 'guard_store_unavailable', uncertain: false, retryable: true }
    }
    if (guard.ok) { outcomes.push({ to: 'staff', via: 'ses', guard }); continue }
    // SES may already have it, or this lead was alerted within 24 hours: a
    // Resend copy could duplicate the alert (K3), so there is none.
    if (guard.uncertain || guard.reason === 'object_cooldown') {
      console.error(`[email] staff alert not sent through SES (${guard.reason}); no K3-a fallback, which could duplicate it`)
      outcomes.push({ to: 'staff', via: 'none', guard })
      continue
    }
    // K3-a: staff allowlist only; the fallback re-checks the recipient itself.
    const fallback = await (deps.fallback ?? sendStaffAlertFallback)({
      to, subject: fallbackSubject(guard.reason, alert.subject), text: alert.text, html: alert.html, replyTo,
    }, { env, fetch: deps.fetch })
    console.error(`[email] staff alert not sent through SES (${guard.reason}); K3-a fallback ${fallback.ok ? 'sent' : `failed (${fallback.reason})`}`)
    outcomes.push({ to: 'staff', via: fallback.ok ? 'resend' : 'none', guard, fallback })
  }
  return outcomes
}
