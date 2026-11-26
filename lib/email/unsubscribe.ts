import { readEmailToken, emailTokenSecret } from '@/lib/email/tokens'
import { rememberSuppression } from '@/lib/email/suppression'

export async function unsubscribeWithToken(token: string): Promise<'ok' | 'expired' | 'invalid' | 'error'> {
  let secret: string
  try {
    secret = emailTokenSecret()
  } catch {
    return 'error'
  }
  const parsed = readEmailToken(token, secret)
  if (!parsed.ok) return parsed.reason === 'expired' ? 'expired' : 'invalid'
  if (parsed.payload.purpose !== 'unsubscribe') return 'invalid'
  try {
    await rememberSuppression(parsed.payload.email, 'unsubscribe')
  } catch {
    return 'error'
  }
  return 'ok'
}
