/** First-touch UTM / click-id cookie (`sg_ft`, 90 days, first-party). */
import { browserOptionalTrackingConsent } from '@/lib/analytics/consent'
import { isSafeCampaignQueryValue } from '@/lib/analytics/internal'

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
] as const

export type FirstTouchKey = (typeof FIRST_TOUCH_KEYS)[number]

export type FirstTouchAttribution = {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  gclid?: string
  fbclid?: string
  landing_path?: string
  referrer?: string
  captured_at?: string
}

const MAX_VALUE_LEN = 200
const MAX_COOKIE_LEN = 1500

function clean(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  return trimmed.slice(0, MAX_VALUE_LEN)
}

function cleanCampaign(key: FirstTouchKey, value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return isSafeCampaignQueryValue(key, trimmed) ? trimmed : undefined
}

function cleanLandingPath(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const firstSegment = value.trim().split(/[?#]/)[0]?.split('/').filter(Boolean)[0]
  return firstSegment ? `/${firstSegment.slice(0, MAX_VALUE_LEN - 1)}` : '/'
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
  for (const key of FIRST_TOUCH_KEYS) {
    const value = cleanCampaign(key, input[key])
    if (value) out[key] = value
  }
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
  return encoded.length > MAX_COOKIE_LEN ? encoded.slice(0, MAX_COOKIE_LEN) : encoded
}

export function extractFirstTouchFromSearch(
  search: string,
  extras?: { landing_path?: string; referrer?: string; now?: string }
): FirstTouchAttribution | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const incoming: FirstTouchAttribution = {}
  for (const key of FIRST_TOUCH_KEYS) {
    const value = cleanCampaign(key, params.get(key))
    if (value) incoming[key] = value
  }
  if (extras?.landing_path) incoming.landing_path = extras.landing_path
  if (extras?.referrer) incoming.referrer = extras.referrer
  incoming.captured_at = extras?.now ?? new Date().toISOString()
  const hasClick = FIRST_TOUCH_KEYS.some((key) => incoming[key])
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
