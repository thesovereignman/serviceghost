import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const CONFIRM_TTL_SECONDS = 48 * 60 * 60
export const UNSUBSCRIBE_TTL_SECONDS = 180 * 24 * 60 * 60

export type EmailTokenPurpose = 'confirm' | 'unsubscribe'

export type EmailTokenPayload = {
  purpose: EmailTokenPurpose
  leadId: string
  email: string
  exp: number
  jti: string
  // Present on Grow-only content requests; legacy confirmation and unsubscribe tokens omit it.
  websiteOrigin?: string
}

export type EmailTokenRead =
  | { ok: true; payload: EmailTokenPayload }
  | { ok: false; reason: 'expired'; payload: EmailTokenPayload }
  | { ok: false; reason: 'malformed' | 'invalid' }

export function emailTokenSecret(): string {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters')
  }
  return secret
}

export function newTokenId(): string {
  return randomBytes(16).toString('base64url')
}

export function signEmailToken(payload: EmailTokenPayload, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = createHmac('sha256', secret).update(body).digest('base64url')
  return `${body}.${sig}`
}

// The Grow lane replays the same provider request on an ambiguous send. Keep
// its bearer link stable without putting the recipient in cleartext in the URL.
export function signPrivateConfirmToken(payload: EmailTokenPayload & { purpose: 'confirm'; websiteOrigin: string }, secret: string): string {
  const signed = signEmailToken(payload, secret)
  const key = createHmac('sha256', secret).update('grow-confirm-encryption-v1').digest()
  const ivKey = createHmac('sha256', secret).update('grow-confirm-iv-v1').digest()
  const iv = createHmac('sha256', ivKey).update(signed).digest().subarray(0, 12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const ciphertext = Buffer.concat([cipher.update(signed, 'utf8'), cipher.final()])
  return 'grow1.' + Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64url')
}

export function readEmailToken(token: string, secret: string, now = Date.now()): EmailTokenRead {
  if (token.startsWith('grow1.')) {
    try {
      if (token.length > 4096) return { ok: false, reason: 'invalid' }
      const bytes = Buffer.from(token.slice(6), 'base64url')
      const key = createHmac('sha256', secret).update('grow-confirm-encryption-v1').digest()
      const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12))
      decipher.setAuthTag(bytes.subarray(12, 28))
      token = Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8')
    } catch {
      return { ok: false, reason: 'invalid' }
    }
  }
  const parts = token.split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: 'malformed' }
  const [body, sig] = parts
  const expected = createHmac('sha256', secret).update(body).digest('base64url')
  const got = Buffer.from(sig)
  const want = Buffer.from(expected)
  if (got.length !== want.length || !timingSafeEqual(got, want)) {
    return { ok: false, reason: 'invalid' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (!isPayload(parsed)) return { ok: false, reason: 'invalid' }
  if (parsed.exp * 1000 <= now) return { ok: false, reason: 'expired', payload: parsed }
  return { ok: true, payload: parsed }
}

function isPayload(value: unknown): value is EmailTokenPayload {
  if (!value || typeof value !== 'object') return false
  const row = value as Record<string, unknown>
  return (
    (row.purpose === 'confirm' || row.purpose === 'unsubscribe') &&
    typeof row.leadId === 'string' &&
    row.leadId.length > 0 &&
    typeof row.email === 'string' &&
    row.email.includes('@') &&
    typeof row.exp === 'number' &&
    Number.isFinite(row.exp) &&
    typeof row.jti === 'string' &&
    row.jti.length > 0 &&
    (row.websiteOrigin === undefined || typeof row.websiteOrigin === 'string')
  )
}
