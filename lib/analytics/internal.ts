/**
 * Traffic we do not want in PostHog project 105971.
 *
 * Used client-side (skip init / $pageview) and server-side (skip capture).
 * Project-level test-account filters still need Jason to set them — see docs/POSTHOG.md.
 */

const INTERNAL_PATH_PREFIXES = ['/team', '/dashboard', '/ops', '/giveaway', '/scorecard'] as const
const INTERNAL_PATHS = new Set(['/login', '/team', '/dashboard', '/ops'])
const SAFE_TRACKING_QUERY_KEYS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid',
])

export const META_ID_KEYS = ['utm_id', 'adset_id', 'ad_id'] as const

export const GOOGLE_AD_KEYS = ['gad_source', 'gad_campaignid', 'gbraid', 'wbraid'] as const
export type PaidPlatform = 'meta' | 'google' | undefined

export function paidPlatform(source?: string | null, medium?: string | null): PaidPlatform {
  if (source?.toLowerCase() === 'google' && ['cpc', 'ppc', 'paid_search'].includes(medium?.toLowerCase() ?? '')) return 'google'
  if (['meta', 'fb', 'ig', 'msg', 'an', 'facebook', 'instagram'].includes(source?.toLowerCase() ?? '')
    && medium?.toLowerCase() === 'paid_social') return 'meta'
  return undefined
}

/** Campaign values are untrusted input, even when their key is familiar. */
export function isSafeCampaignQueryValue(key: string, value: string, platform?: PaidPlatform): boolean {
  if (key === 'client_reference_id')
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  if (key === 'utm_source' && value === 'jasonrashidnia.com') return true
  if (platform === 'meta' && (key === 'utm_campaign' || META_ID_KEYS.some((idKey) => idKey === key))
    && /^\d{14,20}$/.test(value)) return true
  if (platform === 'google' && key === 'gad_source') return /^[1-9]$/.test(value)
  if (platform === 'google' && key === 'gad_campaignid') return /^\d{1,14}$/.test(value)
  const braid = platform === 'google' && (key === 'gbraid' || key === 'wbraid')
  if (!braid && !SAFE_TRACKING_QUERY_KEYS.has(key)) return false
  if (!value) return false
  if (key === 'fbclid' || key === 'gclid' || braid) {
    // Click IDs are opaque and often contain dots or long digit runs. Require
    // a plausible token shape while excluding free text, URLs and email.
    return value.length >= 16
      && value.length <= 250
      && /^[A-Za-z0-9._-]+$/.test(value)
      && /[A-Za-z]/.test(value)
  }
  return value.length <= 80
    && /^[A-Za-z0-9_-]+$/.test(value)
    && !/\d{7,}/.test(value)
}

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

/** A third-party script can observe the browser's full URL even if events strip it. */
export function isSafeThirdPartyUrl(pathname: string, search: string): boolean {
  if (isInternalPath(pathname)) return false
  if (/^\/(?:book\/confirmed|portal|api)(?:\/|$)/.test(pathname)) return false
  const params = new URLSearchParams(search)
  const platform = paidPlatform(params.get('utm_source'), params.get('utm_medium'))
  return [...params].every(
    ([key, value]) => isSafeCampaignQueryValue(key, value, platform)
  )
}

export function isSafePublicTrackingUrl(pathname: string, search: string, hostname: string): boolean {
  return !isInternalHost(hostname) && isSafeThirdPartyUrl(pathname, search)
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
  return parseOpaqueUuid(raw)
}

export function parseVisitorSessionId(raw: FormDataEntryValue | null): string | undefined {
  return parseOpaqueUuid(raw)
}

function parseOpaqueUuid(raw: FormDataEntryValue | null): string | undefined {
  const value = parseHiddenField(raw, 36)
  return value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ? value
    : undefined
}
