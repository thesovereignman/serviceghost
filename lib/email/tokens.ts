import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const CONFIRM_TTL_SECONDS = 48 * 60 * 60
export const UNSUBSCRIBE_TTL_SECONDS = 180 * 24 * 60 * 60

export type EmailTokenPurpose = 'confirm' | 'unsubscribe'

export type EmailTokenPayload = {
  purpose: EmailTokenPurpose
  leadId: string
  email: string
  exp: number
  jti: string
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

export function readEmailToken(token: string, secret: string, now = Date.now()): EmailTokenRead {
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
    row.jti.length > 0
  )
}
