/** First-touch UTM / click-id cookie (`sg_ft`, 90 days, first-party). */
import { browserOptionalTrackingConsent, CLIENT_REFERENCE_SESSION_KEY } from '@/lib/analytics/consent'
import { paidPlatform, type PaidPlatform, GOOGLE_AD_KEYS, isSafeCampaignQueryValue, isSafePublicTrackingUrl, META_ID_KEYS } from '@/lib/analytics/internal'

export const FIRST_TOUCH_COOKIE = 'sg_ft'
export const FIRST_TOUCH_MAX_AGE_DAYS = 90

export const FIRST_TOUCH_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  'fbclid',
  ...META_ID_KEYS,
  ...GOOGLE_AD_KEYS,
] as const

export type FirstTouchKey = (typeof FIRST_TOUCH_KEYS)[number]

export type FirstTouchAttribution = Partial<Record<FirstTouchKey, string>> & {
  client_reference_id?: string
  landing_path?: string
  referrer?: string
  captured_at?: string
}

const MAX_VALUE_LEN = 200
const MAX_COOKIE_LEN = 3800

/** Cross-site reference is an opaque UUID, never a name, email, or free-text field. */
export function parseClientReferenceId(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const id = value.trim()
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ? id.toLowerCase()
    : undefined
}

/** Keep the current referring visit within this tab, separately from an older first-touch cookie. */
export function captureClientReferenceIdInBrowser(): string | undefined {
  if (typeof window === 'undefined' || browserOptionalTrackingConsent() !== 'granted') return undefined
  const { pathname, search, hostname } = window.location
  if (!isSafePublicTrackingUrl(pathname, search, hostname)) return undefined
  const current = parseClientReferenceId(new URLSearchParams(search).get('client_reference_id'))
  try {
    if (current) window.sessionStorage.setItem(CLIENT_REFERENCE_SESSION_KEY, current)
    return current ?? parseClientReferenceId(window.sessionStorage.getItem(CLIENT_REFERENCE_SESSION_KEY))
  } catch {
    // Browser storage is optional; a direct landing URL still carries its ID.
    return current
  }
}

function clean(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  return trimmed.slice(0, MAX_VALUE_LEN)
}

function cleanCampaign(key: FirstTouchKey, value: unknown, platform: PaidPlatform): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return isSafeCampaignQueryValue(key, trimmed, platform) ? trimmed : undefined
}

function cleanLandingPath(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const firstSegment = value.trim().split(/[?#]/)[0]?.split('/').filter(Boolean)[0]
  if (!firstSegment) return '/'
  return /^[a-z][a-z0-9-]{0,79}$/i.test(firstSegment) ? `/${firstSegment}` : undefined
}

function cleanReferrerOrigin(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : undefined
  } catch {
    return undefined
  }
}

export function compactFirstTouch(
  input: FirstTouchAttribution | null | undefined
): FirstTouchAttribution | null {
  if (!input) return null
  const out: FirstTouchAttribution = {}
  const platform = paidPlatform(
    typeof input.utm_source === 'string' ? input.utm_source : null,
    typeof input.utm_medium === 'string' ? input.utm_medium : null,
  )
  for (const key of FIRST_TOUCH_KEYS) {
    const value = cleanCampaign(key, input[key], platform)
    if (value) out[key] = value
  }
  const clientReferenceId = parseClientReferenceId(input.client_reference_id)
  if (clientReferenceId) out.client_reference_id = clientReferenceId
  const landing = input.landing_path ? cleanLandingPath(input.landing_path) : undefined
  const referrer = cleanReferrerOrigin(input.referrer)
  const captured = clean(input.captured_at)
  if (landing) out.landing_path = landing
  if (referrer) out.referrer = referrer
  if (captured) out.captured_at = captured
  return Object.keys(out).length ? out : null
}

export function parseFirstTouch(raw: unknown): FirstTouchAttribution | null {
  if (!raw) return null
  if (typeof raw !== 'string') {
    if (typeof raw === 'object') return compactFirstTouch(raw as FirstTouchAttribution)
    return null
  }
  const text = raw.trim()
  if (!text) return null
  try {
    return compactFirstTouch(JSON.parse(decodeURIComponent(text)) as FirstTouchAttribution)
  } catch {
    try {
      return compactFirstTouch(JSON.parse(text) as FirstTouchAttribution)
    } catch {
      return null
    }
  }
}

export function serializeFirstTouch(ft: FirstTouchAttribution): string {
  const compact = compactFirstTouch(ft)
  if (!compact) return ''
  const encoded = encodeURIComponent(JSON.stringify(compact))
  // Do not save a truncated JSON or percent escape. Drop optional context first.
  if (encoded.length <= MAX_COOKIE_LEN) return encoded
  return encodeURIComponent(JSON.stringify({
    ...firstTouchUtmProps(compact),
    ...(compact.client_reference_id ? { client_reference_id: compact.client_reference_id } : {}),
  }))
}

export function extractFirstTouchFromSearch(
  search: string,
  extras?: { landing_path?: string; referrer?: string; now?: string }
): FirstTouchAttribution | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const platform = paidPlatform(params.get('utm_source'), params.get('utm_medium'))
  const incoming: FirstTouchAttribution = {}
  for (const key of FIRST_TOUCH_KEYS) {
    const value = cleanCampaign(key, params.get(key), platform)
    if (value) incoming[key] = value
  }
  const clientReferenceId = parseClientReferenceId(params.get('client_reference_id'))
  if (clientReferenceId) incoming.client_reference_id = clientReferenceId
  if (extras?.landing_path) incoming.landing_path = extras.landing_path
  if (extras?.referrer) incoming.referrer = extras.referrer
  incoming.captured_at = extras?.now ?? new Date().toISOString()
  const hasClick = FIRST_TOUCH_KEYS.some((key) => incoming[key]) || Boolean(incoming.client_reference_id)
  if (!hasClick && !incoming.landing_path && !incoming.referrer) return null
  return compactFirstTouch(incoming)
}

/** First write wins. Later UTMs do not overwrite an existing first-touch record. */
export function keepFirstTouch(
  existing: FirstTouchAttribution | null | undefined,
  incoming: FirstTouchAttribution | null | undefined
): FirstTouchAttribution | null {
  const prior = compactFirstTouch(existing)
  if (prior) return prior
  return compactFirstTouch(incoming)
}

export function firstTouchHasCampaign(ft: FirstTouchAttribution | null | undefined): boolean {
  if (!ft) return false
  return FIRST_TOUCH_KEYS.some((key) => Boolean(ft[key]))
}

export function readFirstTouchCookie(cookieHeader?: string | null): FirstTouchAttribution | null {
  if (typeof cookieHeader === 'string') {
    const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${FIRST_TOUCH_COOKIE}=([^;]*)`))
    return match?.[1] ? parseFirstTouch(match[1]) : null
  }
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${FIRST_TOUCH_COOKIE}=([^;]*)`))
  return match?.[1] ? parseFirstTouch(match[1]) : null
}

export function writeFirstTouchCookie(ft: FirstTouchAttribution, maxAgeDays = FIRST_TOUCH_MAX_AGE_DAYS): void {
  if (typeof document === 'undefined') return
  const value = serializeFirstTouch(ft)
  if (!value) return
  const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${FIRST_TOUCH_COOKIE}=${value}; Max-Age=${maxAgeDays * 24 * 60 * 60}; Path=/; SameSite=Lax${secure}`
}

/** Capture first-touch from the current URL. No-ops if a cookie already exists. */
export function captureFirstTouchInBrowser(now = new Date().toISOString()): FirstTouchAttribution | null {
  if (typeof window === 'undefined') return null
  if (browserOptionalTrackingConsent() !== 'granted') return null
  const { pathname, search, hostname } = window.location
  if (!isSafePublicTrackingUrl(pathname, search, hostname)) return null
  captureClientReferenceIdInBrowser()
  const existing = readFirstTouchCookie()
  if (existing) return existing
  const incoming = extractFirstTouchFromSearch(window.location.search, {
    landing_path: window.location.pathname,
    referrer: document.referrer || undefined,
    now,
  })
  if (!incoming) return null
  writeFirstTouchCookie(incoming)
  return incoming
}

export function firstTouchUtmProps(
  ft: FirstTouchAttribution | null | undefined
): Record<string, string> {
  const compact = compactFirstTouch(ft)
  if (!compact) return {}
  const props: Record<string, string> = {}
  for (const key of FIRST_TOUCH_KEYS) {
    const value = compact[key]
    if (value) props[key] = value
  }
  return props
}

/** Original consented source, distinct from PostHog's current-session properties. */
export function firstTouchEventProps(ft: FirstTouchAttribution | null | undefined): Record<string, string> {
  const compact = compactFirstTouch(ft)
  if (!compact) return {}
  const props: Record<string, string> = {}
  for (const [key, value] of Object.entries(firstTouchUtmProps(compact))) {
    props[`first_touch_${key}`] = value
  }
  if (compact.client_reference_id) props.first_touch_client_reference_id = compact.client_reference_id
  if (compact.landing_path) props.first_touch_landing_path = compact.landing_path
  if (compact.referrer) props.first_touch_referring_domain = new URL(compact.referrer).hostname
  return props
}

/** Only the observed session entry can populate current conversion attribution. */
export function sessionAttributionProps(touch: FirstTouchAttribution | null | undefined): Record<string, string> {
  const compact = compactFirstTouch(touch)
  if (!compact) return {}
  const props = firstTouchUtmProps(compact)
  if (compact.client_reference_id) props.client_reference_id = compact.client_reference_id
  if (compact.referrer) props.$referring_domain = new URL(compact.referrer).hostname
  return props
}
