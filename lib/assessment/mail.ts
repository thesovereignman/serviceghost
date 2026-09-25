import 'server-only'
import { senderPostalAddress } from '@/lib/email/footer'
import { sendGuardedEmail, type GuardDeps, type GuardedMessage, type GuardRefusal, type GuardResult } from '@/lib/email/guard'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { assessmentCampaignId, assessmentGuardKind, assessmentMailIsCommercial, commercialCountryAllowed, renderAssessmentMail, type AssessmentMailInput } from './templates'
export type { AssessmentMailInput } from './templates'
/**
 * How one send attempt ended, for the outbox (P15):
 * - accepted: SES took the message.
 * - uncertain: SES may have taken it (a lost response). Never retried automatically.
 * - blocked: not sent because of configuration (an unset Reply-To or postal
 *   address, the kill switch, missing AWS credentials, a switch turned off,
 *   the email tables not migrated). It is retried once the configuration is
 *   fixed, without using up an attempt.
 * - retryable: not sent, for a reason that clears on its own (throttling, a cap).
 * - failed: not sent, and retrying the same input cannot help (no consent,
 *   suppressed, rejected by SES, invalid input). An operator can requeue it.
 */
export type AssessmentMailOutcome = { status: 'accepted'; messageId: string } | { status: 'retryable' | 'failed' | 'uncertain' | 'blocked'; error: string }

/** A configuration problem, not a problem with this message: the send is blocked, not failed. */
export class AssessmentMailConfigError extends Error {}

/** Guard refusals caused by configuration: fixing the configuration makes the same send possible. */
const CONFIG_REFUSALS: readonly GuardRefusal[] = [
  'ses_sending_disabled', 'aws_credentials_unavailable', 'missing_reply_to', 'invalid_reply_to', 'postal_address_missing',
  'invalid_from_local_part', 'campaign_not_active', 'guard_store_unavailable', 'email_hash_unavailable',
]

/**
 * Business Leak Scorecard / Growth Assessment email (campaigns
 * sg-business-leak-v1 on tx and sg-business-leak-reminders-v1 on news). Every
 * message goes through the guard (lib/email/guard.ts), which checks consent
 * (the recipient's own case; news needs the confirmed double opt-in),
 * suppression, caps and content, records the send, and uses the transport.
 */

function samePrivateOrigin(value: string, appOrigin: string) {
  let url: URL
  try { url = new URL(value) } catch { throw new Error('Invalid private link') }
  // The links are built from SG_ASSESSMENT_PUBLIC_ORIGIN: a mismatch is configuration.
  if (url.protocol !== 'https:' || url.origin !== appOrigin || url.username || url.password) throw new AssessmentMailConfigError('Invalid private link origin')
}

/** Validate the links and render the guarded message. Throws on invalid input, or AssessmentMailConfigError on configuration. */
export function buildAssessmentMessage(input: AssessmentMailInput, env: NodeJS.ProcessEnv = process.env): GuardedMessage {
  let origin: string
  try { origin = new URL(env.SG_ASSESSMENT_PUBLIC_ORIGIN || 'https://serviceghost.ai').origin } catch { throw new AssessmentMailConfigError('Invalid SG_ASSESSMENT_PUBLIC_ORIGIN') }
  samePrivateOrigin(input.resultUrl, origin)
  samePrivateOrigin(input.unsubscribeUrl, origin)
  if (input.consentUrl) samePrivateOrigin(input.consentUrl, origin)
  if (input.calendarUrl) {
    // Compare against the same normalized value the worker passes in (P3).
    let calendar: URL
    try { calendar = new URL(input.calendarUrl) } catch { throw new AssessmentMailConfigError('Calendar not configured') }
    if (calendar.protocol !== 'https:' || input.calendarUrl !== getAssessmentCalendarUrl(env)) throw new AssessmentMailConfigError('Calendar not configured')
  }
  if (![input.caseId, input.outboxId].every(v => /^[a-zA-Z0-9_-]{1,128}$/.test(v))) throw new Error('Invalid tracking identity')
  const reminder = input.kind.startsWith('reminder_')
  if (reminder && !input.reminderConsent) throw new Error('Reminders require confirmed consent')
  // C10: reminders are commercial, so only for a recipient known to be in the US.
  if (reminder && !commercialCountryAllowed(input.country)) throw new Error('Reminders require a US recipient')
  const content = renderAssessmentMail(input, { origin, postalAddress: senderPostalAddress(env) })
  const oneClick = new URL('/api/assessment/unsubscribe', origin)
  oneClick.searchParams.set('token', new URL(input.unsubscribeUrl).pathname.split('/').pop() || '')
  return {
    campaignId: assessmentCampaignId(input.kind), kind: assessmentGuardKind(input), to: input.email,
    subject: content.subject, text: content.text, html: content.html,
    objectId: input.outboxId, tags: { case_id: input.caseId },
    ...(assessmentMailIsCommercial(input) ? { optOutUrl: input.unsubscribeUrl } : {}),
    ...(reminder ? { listUnsubscribeUrl: oneClick.toString() } : {}),
  }
}

/** Map a guard result onto the outbox states. A lost response stays uncertain: never resent. */
export function assessmentMailOutcome(result: GuardResult): AssessmentMailOutcome {
  if (result.ok) return { status: 'accepted', messageId: result.messageId }
  if (result.uncertain) return { status: 'uncertain', error: `SES acceptance is unknown (${result.reason}); reconcile provider events before retry` }
  if (CONFIG_REFUSALS.includes(result.reason)) return { status: 'blocked', error: `Not sent (configuration): ${result.reason}` }
  return { status: result.retryable ? 'retryable' : 'failed', error: `Not sent: ${result.reason}` }
}

/** SES has no send idempotency key. Exactly one SDK attempt (lib/email/ses.ts); a lost
 * response is quarantined until provider events reconcile the outbox record. */
export async function sendAssessmentMail(input: AssessmentMailInput, deps: GuardDeps = {}): Promise<AssessmentMailOutcome> {
  const env = deps.env ?? process.env
  if (env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true') return { status: 'blocked', error: 'Not sent (configuration): assessment email is disabled' }
  if (input.kind.startsWith('reminder_') && env.SG_ASSESSMENT_REMINDERS_ENABLED !== 'true') return { status: 'blocked', error: 'Not sent (configuration): reminder delivery is disabled' }
  let message: GuardedMessage
  try { message = buildAssessmentMessage(input, env) } catch (error) {
    // Nothing reached SES either way (P15): configuration is blocked, invalid input failed.
    return error instanceof AssessmentMailConfigError
      ? { status: 'blocked', error: `Not sent (configuration): ${error.message}` }
      : { status: 'failed', error: 'Not sent: the message input is invalid' }
  }
  return assessmentMailOutcome(await sendGuardedEmail(message, deps))
}
