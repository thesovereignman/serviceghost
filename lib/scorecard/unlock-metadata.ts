/**
 * Decide whether a Stripe Checkout Session is a $97 scorecard unlock, and
 * work out which scorecard URL the buyer should receive.
 *
 * Two shapes are supported:
 *  - DB-backed reports: session.metadata.scorecard_id (set by /api/scorecard/unlock).
 *  - Static / hand-built reports sold via a Stripe Payment Link: the payment
 *    link carries purpose=scorecard_full_report_unlock, prospect, scorecard_url.
 *    Stripe does NOT copy payment-link metadata onto the session, so callers
 *    pass the payment link's metadata as a fallback.
 */

export const SCORECARD_UNLOCK_PURPOSE = 'scorecard_full_report_unlock'

type Metadata = Record<string, string | undefined> | null | undefined

export type ScorecardUnlockContext = {
  scorecardId: string | null
  scorecardUrl: string
  prospect: string | null
  metadataSource: 'session' | 'payment_link'
}

function clean(value: string | undefined | null): string | null {
  const v = value?.trim()
  return v ? v : null
}

/** True when this metadata marks a scorecard unlock (purpose or scorecard_id). */
export function isScorecardUnlockMetadata(metadata: Metadata): boolean {
  if (!metadata) return false
  return (
    clean(metadata.purpose) === SCORECARD_UNLOCK_PURPOSE || Boolean(clean(metadata.scorecard_id))
  )
}

/** Only accept absolute https URLs for the link we hand to GHL. */
function safeHttpsUrl(value: string | null): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export function buildScorecardUrl(scorecardId: string, appUrl?: string): string {
  const base = (appUrl || 'https://serviceghost.ai').replace(/\/+$/, '')
  return `${base}/scorecard/${encodeURIComponent(scorecardId)}/v3`
}

/**
 * Resolve the unlock context from session metadata first, then payment link
 * metadata. Returns null when neither marks a scorecard unlock or no usable
 * scorecard URL can be derived.
 */
export function resolveScorecardUnlock(
  sessionMetadata: Metadata,
  paymentLinkMetadata?: Metadata,
  appUrl?: string
): ScorecardUnlockContext | null {
  let metadata: Metadata = null
  let metadataSource: ScorecardUnlockContext['metadataSource'] = 'session'

  if (isScorecardUnlockMetadata(sessionMetadata)) {
    metadata = sessionMetadata
  } else if (isScorecardUnlockMetadata(paymentLinkMetadata)) {
    metadata = paymentLinkMetadata
    metadataSource = 'payment_link'
  }
  if (!metadata) return null

  const scorecardId = clean(metadata.scorecard_id)
  const scorecardUrl =
    safeHttpsUrl(clean(metadata.scorecard_url)) ??
    (scorecardId ? buildScorecardUrl(scorecardId, appUrl) : null)

  if (!scorecardUrl) return null

  return {
    scorecardId,
    scorecardUrl,
    prospect: clean(metadata.prospect),
    metadataSource,
  }
}
