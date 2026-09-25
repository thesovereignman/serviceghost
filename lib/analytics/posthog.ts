import posthog from 'posthog-js'
import { isPrivatePlatformPath } from '@/lib/platform/private-path'

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
export const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'

let initialized = false

/**
 * Client PostHog init.
 * Brand handoff (About and Utility): no session replay / heatmaps / ad cookies.
 * Pageviews are manual via PostHogPageView for App Router.
 */
export function initPostHog() {
  if (initialized || typeof window === 'undefined' || !POSTHOG_KEY || isPrivatePlatformPath(window.location.pathname)) return
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only',
    capture_pageview: false,
    capture_pageleave: true,
    persistence: 'localStorage+cookie',
    disable_session_recording: true,
    enable_heatmaps: false,
    // Private portal, result and preference pages carry capability tokens in
    // their URLs; never send an event from them.
    before_send: (event) => (isPrivatePlatformPath(window.location.pathname) ? null : event),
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

export { posthog }
