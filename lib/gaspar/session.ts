import { createHmac, timingSafeEqual } from 'node:crypto'
import { gasparInternalSecret } from '@/lib/gaspar/enabled'

export const GASPAR_SESSION_COOKIE = 'gaspar_session'
const SESSION_TTL_SECONDS = 30 * 60

type SessionPayload = {
  iat: number
  sourcePage?: string
}

function secret(): string {
  const s = gasparInternalSecret()
  if (!s) throw new Error('GASPAR_INTERNAL_SECRET or SESSION_SECRET must be set')
  return s
}

function sign(body: string): string {
  return createHmac('sha256', secret()).update(body).digest('hex')
}

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

export function mintGasparSession(sourcePage?: string): string {
  const payload: SessionPayload = {
    iat: Math.floor(Date.now() / 1000),
    sourcePage: sourcePage?.slice(0, 500) || undefined,
  }
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${body}.${sign(body)}`
}

export function readGasparSession(cookieValue: string | undefined): SessionPayload | null {
  if (!cookieValue) return null
  const dot = cookieValue.lastIndexOf('.')
  if (dot <= 0) return null
  const body = cookieValue.slice(0, dot)
  const sig = cookieValue.slice(dot + 1)
  try {
    if (!safeEqual(sig, sign(body))) return null
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload
    if (!payload || typeof payload.iat !== 'number') return null
    const age = Math.floor(Date.now() / 1000) - payload.iat
    if (age < 0 || age > SESSION_TTL_SECONDS) return null
    return payload
  } catch {
    return null
  }
}

export function gasparSessionCookieOptions(): {
  httpOnly: true
  secure: boolean
  sameSite: 'lax'
  path: '/'
  maxAge: number
} {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  }
}
