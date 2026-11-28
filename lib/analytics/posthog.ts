import posthog from 'posthog-js'
import { isSafePublicTrackingUrl, META_ID_KEYS, GOOGLE_AD_KEYS } from '@/lib/analytics/internal'
import { browserOptionalTrackingConsent } from '@/lib/analytics/consent'
import {
  captureFirstTouchInBrowser,
  FIRST_TOUCH_KEYS,
  firstTouchEventProps,
  extractFirstTouchFromSearch,
  readFirstTouchCookie,
} from '@/lib/analytics/first-touch'

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
export const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'
const POSTHOG_UI_HOST = 'https://us.posthog.com'

let initialized = false

/**
 * Client PostHog init.
 * Brand handoff (About and Utility): no session replay / heatmaps / ad cookies.
 * Pageviews are manual via PostHogPageView for App Router.
 * Skips localhost, Vercel preview hosts, and internal paths (/team, /dashboard, /login, /ops).
 */
export function initPostHog() {
  if (initialized || typeof window === 'undefined' || !POSTHOG_KEY) return
  if (browserOptionalTrackingConsent() !== 'granted') return
  if (!isSafePublicTrackingUrl(window.location.pathname, window.location.search, window.location.hostname)) return
  const firstTouch = captureFirstTouchInBrowser() ?? readFirstTouchCookie()
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    ui_host: POSTHOG_UI_HOST,
    person_profiles: 'identified_only',
    custom_campaign_params: [...META_ID_KEYS, ...GOOGLE_AD_KEYS],
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: false,
    persistence: 'localStorage+cookie',
    disable_session_recording: true,
    enable_heatmaps: false,
    before_send: (event) => {
      if (!event) return null
      if (!isSafePublicTrackingUrl(window.location.pathname, window.location.search, window.location.hostname)) return null
      if (browserOptionalTrackingConsent() !== 'granted') return null
      // Booking and report URLs can contain customer data. Keep URL paths only.
      for (const key of ['$current_url', '$referrer', 'destination']) {
        const value = event?.properties?.[key]
        if (typeof value === 'string') {
          try {
            const parsed = new URL(value, window.location.origin)
            event.properties[key] = key === 'destination' && parsed.origin !== window.location.origin
              ? parsed.origin
              : `${parsed.origin}${parsed.pathname}`
          } catch {
            delete event.properties[key]
          }
        }
      }
      if (event?.properties?.$referrer?.includes('/giveaway')) {
        delete event.properties.$referrer
        delete event.properties.$referring_domain
      }
      Object.assign(event.properties, firstTouchEventProps(firstTouch))
      return event
    },
    loaded: (ph) => {
      // Older site versions persisted first-touch UTMs as ordinary event properties.
      // PostHog manages session campaign data in separate session persistence.
      for (const key of FIRST_TOUCH_KEYS) ph.unregister(key)
    },
  })
  initialized = true
}

export function isPostHogReady() {
  return initialized
}

export function captureEvent(
  event: string,
  properties?: Record<string, string | number | boolean | null | undefined>
) {
  if (typeof window === 'undefined' || !POSTHOG_KEY) return
  if (browserOptionalTrackingConsent() !== 'granted') return
  if (!isSafePublicTrackingUrl(window.location.pathname, window.location.search, window.location.hostname)) return
  initPostHog()
  if (!initialized) return
  posthog.capture(event, properties)
}

/**
 * Anonymous visitor id for server-side capture. Empty when PostHog is off
 * (no key, internal path, localhost, preview). Server then falls back to email.
 */
export function getVisitorDistinctId(): string {
  if (typeof window === 'undefined' || !POSTHOG_KEY) return ''
  if (browserOptionalTrackingConsent() !== 'granted') return ''
  if (!isSafePublicTrackingUrl(window.location.pathname, window.location.search, window.location.hostname)) return ''
  if (!initialized) return ''
  try {
    return posthog.get_distinct_id() || ''
  } catch {
    return ''
  }
}

export function peekSessionId(): string | undefined {
  if (typeof window === 'undefined' || !initialized || browserOptionalTrackingConsent() !== 'granted') return undefined
  try {
    return posthog.get_session_id()
  } catch {
    return undefined
  }
}

// Read the SDK's entry URL for this session, including custom Meta IDs. Pass
// only validated attribution to the server. A missing entry stays unattributed.
export function readSessionAttribution() {
  if (!getVisitorDistinctId()) return null
  const props = posthog.sessionPropsManager?.getSessionProps()
  const raw = props?.$session_entry_url
  if (!props || typeof raw !== 'string') return null
  try {
    const entry = new URL(raw)
    if (entry.origin !== window.location.origin || !isSafePublicTrackingUrl(entry.pathname, entry.search, entry.hostname)) return null
    return extractFirstTouchFromSearch(entry.search, {
      referrer: typeof props.$session_entry_referrer === 'string' ? props.$session_entry_referrer : undefined,
    })
  } catch {
    return null
  }
}

export { posthog }
