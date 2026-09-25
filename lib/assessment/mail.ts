import 'server-only'
import { senderPostalAddress } from '@/lib/email/footer'
import { sendGuardedEmail, type GuardDeps, type GuardedMessage, type GuardResult } from '@/lib/email/guard'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { assessmentCampaignId, isCommercialAssessmentMail, renderAssessmentMail, type AssessmentMailInput } from './templates'
export type { AssessmentMailInput } from './templates'
export type AssessmentMailOutcome = { status: 'accepted'; messageId: string } | { status: 'retryable' | 'failed' | 'uncertain'; error: string }

/**
 * Business Leak Scorecard / Growth Assessment email (campaigns
 * sg-business-leak-v1 on tx and sg-business-leak-reminders-v1 on news). Every
 * message goes through the guard (lib/email/guard.ts), which checks consent
 * (the recipient's own case; news needs the confirmed double opt-in),
 * suppression, caps and content, records the send, and uses the transport.
 */

function samePrivateOrigin(value: string, appOrigin: string) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.origin !== appOrigin || url.username || url.password) throw new Error('Invalid private link origin')
}

/** Validate the links and render the guarded message. Throws on invalid input or configuration. */
export function buildAssessmentMessage(input: AssessmentMailInput, env: NodeJS.ProcessEnv = process.env): GuardedMessage {
  const origin = new URL(env.SG_ASSESSMENT_PUBLIC_ORIGIN || 'https://serviceghost.ai').origin
  samePrivateOrigin(input.resultUrl, origin)
  samePrivateOrigin(input.unsubscribeUrl, origin)
  if (input.consentUrl) samePrivateOrigin(input.consentUrl, origin)
  if (input.calendarUrl) {
    // Compare against the same normalized value the worker passes in (P3).
    const calendar = new URL(input.calendarUrl)
    if (calendar.protocol !== 'https:' || input.calendarUrl !== getAssessmentCalendarUrl(env)) throw new Error('Calendar not configured')
  }
  if (![input.caseId, input.outboxId].every(v => /^[a-zA-Z0-9_-]{1,128}$/.test(v))) throw new Error('Invalid tracking identity')
  const reminder = input.kind.startsWith('reminder_')
  if (reminder && !input.reminderConsent) throw new Error('Reminders require confirmed consent')
  const content = renderAssessmentMail(input, { origin, postalAddress: senderPostalAddress(env) })
  const oneClick = new URL('/api/assessment/unsubscribe', origin)
  oneClick.searchParams.set('token', new URL(input.unsubscribeUrl).pathname.split('/').pop() || '')
  return {
    campaignId: assessmentCampaignId(input.kind), kind: input.kind, to: input.email,
    subject: content.subject, text: content.text, html: content.html,
    objectId: input.outboxId, tags: { case_id: input.caseId },
    ...(isCommercialAssessmentMail(input.kind) ? { optOutUrl: input.unsubscribeUrl } : {}),
    ...(reminder ? { listUnsubscribeUrl: oneClick.toString() } : {}),
  }
}

/** Map a guard result onto the outbox states. A lost response stays uncertain: never resent. */
export function assessmentMailOutcome(result: GuardResult): AssessmentMailOutcome {
  if (result.ok) return { status: 'accepted', messageId: result.messageId }
  if (result.uncertain) return { status: 'uncertain', error: `SES acceptance is unknown (${result.reason}); reconcile provider events before retry` }
  return { status: result.retryable ? 'retryable' : 'failed', error: `Not sent: ${result.reason}` }
}

/** SES has no send idempotency key. Exactly one SDK attempt (lib/email/ses.ts); a lost
 * response is quarantined until provider events reconcile the outbox record. */
export async function sendAssessmentMail(input: AssessmentMailInput, deps: GuardDeps = {}): Promise<AssessmentMailOutcome> {
  const env = deps.env ?? process.env
  if (env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true') return { status: 'retryable', error: 'Assessment email is disabled' }
  if (input.kind.startsWith('reminder_') && env.SG_ASSESSMENT_REMINDERS_ENABLED !== 'true') return { status: 'retryable', error: 'Reminder delivery is disabled' }
  let message: GuardedMessage
  try { message = buildAssessmentMessage(input, env) } catch { return { status: 'failed', error: 'Email configuration or validated input is incomplete' } }
  return assessmentMailOutcome(await sendGuardedEmail(message, deps))
}
