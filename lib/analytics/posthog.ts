import posthog from 'posthog-js'
import { EVENT, type EventProps, type PropertyValue } from '@/lib/analytics/events'
import {
  captureFirstTouchInBrowser,
  firstTouchUtmProps,
  readFirstTouchCookie,
} from '@/lib/analytics/first-touch'

const POSTHOG_UI_HOST = 'https://us.posthog.com'

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
export const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'

let initialized = false

/**
 * Client PostHog init.
 * Brand handoff (About and Utility): no session replay / heatmaps / ad cookies.
 * Pageviews are manual via PostHogPageView for App Router.
 * `ui_host` stays on us.posthog.com so toolbar / recordings UI work when
 * `NEXT_PUBLIC_POSTHOG_HOST` is switched to the n.serviceghost.ai proxy.
 */
export function initPostHog() {
  if (initialized || typeof window === 'undefined' || !POSTHOG_KEY) return
  const firstTouch = captureFirstTouchInBrowser() ?? readFirstTouchCookie()
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    ui_host: POSTHOG_UI_HOST,
    person_profiles: 'identified_only',
    capture_pageview: false,
    capture_pageleave: true,
    persistence: 'localStorage+cookie',
    disable_session_recording: true,
    enable_heatmaps: false,
    loaded: (ph) => {
      const props = firstTouchUtmProps(firstTouch)
      if (Object.keys(props).length) {
        ph.register_once(props)
      }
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
  initPostHog()
  posthog.capture(event, properties)
}

/** Identify after assessment / waitlist email capture — no PII beyond email. */
export function identifyEmail(email: string, traits?: Record<string, string>) {
  if (typeof window === 'undefined' || !POSTHOG_KEY || !email) return
  initPostHog()
  posthog.identify(email.toLowerCase(), { email: email.toLowerCase(), ...traits })
}

export function registerLeadSuperProperties(leadId: string) {
  if (typeof window === 'undefined' || !POSTHOG_KEY || !leadId) return
  initPostHog()
  posthog.register({ lead_id: leadId, funnel_version: 'paid-v1' })
}

export function peekDistinctId(): string | undefined {
  if (typeof window === 'undefined' || !initialized) return undefined
  try {
    return posthog.get_distinct_id()
  } catch {
    return undefined
  }
}

export function track<E extends keyof EventProps>(event: E, properties: EventProps[E]): void {
  captureEvent(EVENT[event], properties as Record<string, PropertyValue>)
}

export function peekSessionId(): string | undefined {
  if (typeof window === 'undefined' || !initialized) return undefined
  try {
    return posthog.get_session_id()
  } catch {
    return undefined
  }
}

export { posthog }
