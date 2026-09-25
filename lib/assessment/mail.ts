import { SendEmailCommand, type SendEmailCommandInput } from '@aws-sdk/client-sesv2'
import { sesStreamIdentity } from '@/lib/email/streams'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { renderAssessmentMail, type AssessmentMailInput } from './templates'
export type { AssessmentMailInput } from './templates'
export type AssessmentMailOutcome = { status: 'accepted'; messageId: string } | { status: 'retryable' | 'failed' | 'uncertain'; error: string }

function samePrivateOrigin(value: string, appOrigin: string) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.origin !== appOrigin || url.username || url.password) throw new Error('Invalid private link origin')
}
export function buildAssessmentMessage(input: AssessmentMailInput, env: NodeJS.ProcessEnv = process.env): SendEmailCommandInput {
  const origin = new URL(env.SG_ASSESSMENT_PUBLIC_ORIGIN || 'https://serviceghost.ai').origin
  samePrivateOrigin(input.resultUrl, origin)
  samePrivateOrigin(input.unsubscribeUrl, origin)
  if (input.consentUrl) samePrivateOrigin(input.consentUrl, origin)
  if (input.calendarUrl) {
    // Compare against the same normalized value the worker passes in (P3).
    const calendar = new URL(input.calendarUrl)
    if (calendar.protocol !== 'https:' || input.calendarUrl !== getAssessmentCalendarUrl(env)) throw new Error('Calendar not configured')
  }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(input.email)) throw new Error('Invalid recipient')
  if (![input.caseId, input.outboxId].every(v => /^[a-zA-Z0-9_-]{1,128}$/.test(v))) throw new Error('Invalid tracking identity')
  const reminder = input.kind.startsWith('reminder_')
  if (reminder && !input.reminderConsent) throw new Error('Reminders require confirmed consent')
  const stream = reminder ? 'news' : 'tx'
  const replyTo = env.SG_ASSESSMENT_REPLY_TO || 'hello@serviceghost.ai'
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(replyTo)) throw new Error('Invalid reply mailbox')
  const content = renderAssessmentMail(input)
  const oneClick = new URL('/api/assessment/unsubscribe', origin)
  oneClick.searchParams.set('token', new URL(input.unsubscribeUrl).pathname.split('/').pop() || '')
  return {
    ...sesStreamIdentity(stream),
    ReplyToAddresses: [replyTo], Destination: { ToAddresses: [input.email.toLowerCase()] },
    EmailTags: Object.entries({ campaign_id: 'sg-business-leak-v1', brand: 'service-ghost', stream, outbox_id: input.outboxId, case_id: input.caseId, message_kind: input.kind }).map(([Name, Value]) => ({ Name, Value })),
    Content: { Simple: { Subject: { Data: content.subject, Charset: 'UTF-8' }, Body: { Html: { Data: content.html, Charset: 'UTF-8' }, Text: { Data: content.text, Charset: 'UTF-8' } }, ...(reminder ? { Headers: [{ Name: 'List-Unsubscribe', Value: `<${oneClick.toString()}>` }, { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' }] } : {}) } },
  }
}

/** SES has no send idempotency key. Exactly one SDK attempt; a lost response is
 * quarantined until provider events reconcile the outbox record. Never retry it. */
export async function sendAssessmentMail(input: AssessmentMailInput): Promise<AssessmentMailOutcome> {
  if (process.env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true') return { status: 'retryable', error: 'Assessment email is disabled' }
  if (input.kind.startsWith('reminder_') && process.env.SG_ASSESSMENT_REMINDERS_ENABLED !== 'true') return { status: 'retryable', error: 'Reminder delivery is disabled' }
  let message: SendEmailCommandInput
  try { message = buildAssessmentMessage(input) } catch { return { status: 'failed', error: 'Email configuration or validated input is incomplete' } }
  // Shared SES client (lib/email/ses.ts), single attempt: never an SDK retry.
  // Loaded lazily so the message builder stays testable without app env.
  let client: Awaited<ReturnType<typeof import('@/lib/email/ses')['getStreamSesClient']>>
  try { client = (await import('@/lib/email/ses')).getStreamSesClient({ maxAttempts: 1 }) }
  catch { return { status: 'retryable', error: 'Email transport is not configured' } }
  try {
    const result = await client.send(new SendEmailCommand(message), { abortSignal: AbortSignal.timeout(15_000) })
    return result.MessageId ? { status: 'accepted', messageId: result.MessageId } : { status: 'uncertain', error: 'SES returned no message identifier; reconcile before retry' }
  } catch (error) {
    return classifyMailError(error)
  }
}
export function classifyMailError(error: unknown): AssessmentMailOutcome {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } }
  if (e.name === 'TooManyRequestsException' && e.$metadata?.httpStatusCode === 429) return { status: 'retryable', error: 'SES throttled before acceptance' }
  if (e.$metadata?.httpStatusCode && e.$metadata.httpStatusCode >= 400 && e.$metadata.httpStatusCode < 500) return { status: 'failed', error: `SES rejected request (${e.$metadata.httpStatusCode})` }
  return { status: 'uncertain', error: 'SES acceptance is unknown; reconcile provider events before retry' }
}
