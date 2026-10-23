import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Single-user password gate.
 *
 * Cookie format:   <issuedAt>.<hmacHex>
 *   issuedAt is unix-seconds since epoch.
 *   hmacHex  is HMAC-SHA256(SESSION_SECRET, issuedAt) as hex.
 *
 * The cookie carries no PII — there's only one user. The HMAC just
 * proves the cookie was issued by us (i.e. someone knew APP_PASSWORD).
 *
 * Sessions live for SESSION_TTL_DAYS days. Cookie itself is set with a
 * 30-day Max-Age so the browser auto-discards even without us checking.
 */

export const SESSION_COOKIE = 'ph_session'
const SESSION_TTL_DAYS = 30
const SESSION_TTL_SECONDS = SESSION_TTL_DAYS * 24 * 60 * 60

function getSecret(): string {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must be set to at least 32 characters before using auth.')
  }
  return secret
}

/** Constant-time string compare. */
function constantTimeStringEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

/** Compare a submitted password to APP_PASSWORD in constant time. */
export function verifyPassword(submitted: string): boolean {
  const password = process.env.APP_PASSWORD
  if (!password) {
    throw new Error('APP_PASSWORD must be set before using auth.')
  }
  return constantTimeStringEqual(submitted, password)
}

function sign(issuedAt: number): string {
  return createHmac('sha256', getSecret()).update(String(issuedAt)).digest('hex')
}

/** Mint a fresh session cookie value. */
export function createSession(): string {
  const issuedAt = Math.floor(Date.now() / 1000)
  return `${issuedAt}.${sign(issuedAt)}`
}

/**
 * Verify a session cookie value. Returns true iff the HMAC matches
 * AND the issuedAt is within SESSION_TTL.
 */
export function verifySession(cookieValue: string | undefined): boolean {
  return getSessionAgeSeconds(cookieValue) !== null
}

/**
 * Return the age of a session cookie in seconds, or null if the cookie
 * is invalid (bad signature, expired, malformed). The proxy uses this
 * to decide whether to mint a fresh cookie for sliding-session refresh.
 */
export function getSessionAgeSeconds(cookieValue: string | undefined): number | null {
  if (!cookieValue) return null
  const dot = cookieValue.indexOf('.')
  if (dot <= 0) return null

  const issuedAtStr = cookieValue.slice(0, dot)
  const sigHex = cookieValue.slice(dot + 1)
  // Reject malformed hex before decoding: equal character lengths can decode
  // to different byte lengths, which makes timingSafeEqual throw.
  if (!/^[a-f0-9]{64}$/i.test(sigHex)) return null

  const issuedAt = Number(issuedAtStr)
  if (!Number.isFinite(issuedAt)) return null

  const ageSeconds = Math.floor(Date.now() / 1000) - issuedAt
  if (ageSeconds < 0 || ageSeconds > SESSION_TTL_SECONDS) return null

  const expectedSigHex = sign(issuedAt)
  if (sigHex.length !== expectedSigHex.length) return null
  const ok = timingSafeEqual(
    Buffer.from(sigHex, 'hex'),
    Buffer.from(expectedSigHex, 'hex')
  )
  return ok ? ageSeconds : null
}

/**
 * Sessions older than this threshold get refreshed by the proxy on the
 * next authenticated request. Keeps active users logged in indefinitely
 * without giving every issued cookie a forever lifespan.
 */
export const SESSION_REFRESH_THRESHOLD_SECONDS = 7 * 24 * 60 * 60

/** Cookie options for the auth cookie. Used both at login (set) and logout (clear). */
export function sessionCookieOptions(isProduction: boolean) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  }
}

/**
 * Server-side auth check. Reads the session cookie via Next 16's async
 * `cookies()` and returns true iff it's a valid HMAC-signed session.
 *
 * Use from server actions and route handlers — the proxy enforces this
 * at the page level, but server actions can be invoked from any origin
 * that holds a session cookie, and route handlers need their own gate.
 */
export async function isAuthenticated(): Promise<boolean> {
  const { cookies } = await import('next/headers')
  const store = await cookies()
  return verifySession(store.get(SESSION_COOKIE)?.value)
}
