import { env } from '@/lib/env'
import { getSesClient } from '@/lib/email/ses-client'
import { sendEmailViaSES } from '@/lib/email/ses'
import { productionSenderAllowed } from '@/lib/email/sender-guard'

/**
 * Transactional send for the confirmed-scorecard lane. Returns the provider message ID.
 *
 * Uses the existing verified SES sender (SES_FROM_EMAIL, transactional configuration)
 * whenever SES is configured. Resend is used only when SES is not configured, and never
 * from the resend.dev sandbox domain in production. A failed SES send is not retried on
 * Resend, so one ambiguous attempt cannot become two emails from two providers.
 * Replays of the same Resend message must provide an unchanged body and idempotency key.
 */
export async function sendGrowTransactionalEmail(
  email: string,
  message: { subject: string; html: string; text: string },
  idempotencyKey: string,
): Promise<string> {
  if (getSesClient()) {
    const result = await sendEmailViaSES({
      to: [email], subject: message.subject, html: message.html, text: message.text,
      replyTo: env.SES_REPLY_TO_EMAIL, kind: 'transactional',
    })
    if (!result.success || !result.messageId) throw new Error('Transactional delivery unavailable')
    return result.messageId
  }
  if (!env.RESEND_API_KEY) throw new Error('Transactional delivery unavailable')
  if (!productionSenderAllowed(env.RESEND_FROM)) {
    console.error('[email] refusing to send from the resend.dev sandbox domain in production')
    throw new Error('Transactional delivery unavailable')
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from: env.RESEND_FROM, to: [email], reply_to: env.SES_REPLY_TO_EMAIL, ...message }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Transactional delivery unavailable')
  const { id } = await response.json()
  if (typeof id !== 'string' || !id.trim()) throw new Error('Transactional delivery receipt missing')
  return id
}
