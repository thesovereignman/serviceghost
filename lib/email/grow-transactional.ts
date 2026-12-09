import { env } from '@/lib/env'

// Replays of the same message must provide an unchanged body and idempotency key.
export async function sendGrowTransactionalEmail(
  email: string,
  message: { subject: string; html: string; text: string },
  idempotencyKey: string,
): Promise<string> {
  if (!env.RESEND_API_KEY) throw new Error('Transactional delivery unavailable')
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
