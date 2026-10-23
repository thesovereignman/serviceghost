/**
 * Traffic we do not want in PostHog project 105971.
 *
 * Used client-side (skip init / $pageview) and server-side (skip capture).
 * Project-level test-account filters still need Jason to set them — see docs/POSTHOG.md.
 */

const INTERNAL_PATH_PREFIXES = ['/team', '/dashboard', '/ops', '/giveaway'] as const
const INTERNAL_PATHS = new Set(['/login', '/team', '/dashboard', '/ops'])

export function isInternalPath(pathname: string): boolean {
  const path = pathname.split('?')[0] || '/'
  if (INTERNAL_PATHS.has(path)) return true
  return INTERNAL_PATH_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  )
}

export function isInternalHost(hostname: string): boolean {
  const host = hostname.split(':')[0].toLowerCase()
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true
  if (host.endsWith('.localhost')) return true
  if (host.endsWith('.vercel.app')) return true
  return false
}

/** Client: skip PostHog on internal routes, localhost, and Vercel preview hosts. */
export function shouldCaptureAnalytics(pathname?: string, hostname?: string): boolean {
  if (pathname && isInternalPath(pathname)) return false
  if (hostname && isInternalHost(hostname)) return false
  return true
}

/**
 * Server: skip capture on Vercel preview/dev and local `next dev`.
 * Production Vercel sets VERCEL_ENV=production.
 */
export function shouldCaptureServerEvents(): boolean {
  const vercelEnv = process.env.VERCEL_ENV
  if (vercelEnv && vercelEnv !== 'production') return false
  if (!vercelEnv && process.env.NODE_ENV === 'development') return false
  return true
}

/** Hidden-field visitor id / session id / current URL from the scorecard form. */
export function parseHiddenField(
  raw: FormDataEntryValue | null,
  maxLen = 400
): string | undefined {
  if (typeof raw !== 'string') return undefined
  const value = raw.trim()
  if (!value || value.length > maxLen) return undefined
  if (value === 'undefined' || value === 'null' || value === 'ok') return undefined
  return value
}

export function parseVisitorDistinctId(raw: FormDataEntryValue | null): string | undefined {
  return parseHiddenField(raw, 400)
}
