import posthog from 'posthog-js'
import { shouldCaptureAnalytics } from '@/lib/analytics/internal'

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
export const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'

let initialized = false

/**
 * Client PostHog init.
 * Brand handoff (About and Utility): no session replay / heatmaps / ad cookies.
 * Pageviews are manual via PostHogPageView for App Router.
 * Skips localhost, Vercel preview hosts, and internal paths (/team, /dashboard, /login, /ops).
 */
export function initPostHog() {
  if (initialized || typeof window === 'undefined' || !POSTHOG_KEY) return
  if (!shouldCaptureAnalytics(window.location.pathname, window.location.hostname)) return
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: 'identified_only',
    capture_pageview: false,
    capture_pageleave: true,
    persistence: 'localStorage+cookie',
    disable_session_recording: true,
    enable_heatmaps: false,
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
  if (!shouldCaptureAnalytics(window.location.pathname, window.location.hostname)) return
  initPostHog()
  if (!initialized) return
  posthog.capture(event, properties)
}

/** Identify after assessment / waitlist email capture — no PII beyond email. */
export function identifyEmail(email: string, traits?: Record<string, string>) {
  if (typeof window === 'undefined' || !POSTHOG_KEY || !email) return
  if (!shouldCaptureAnalytics(window.location.pathname, window.location.hostname)) return
  initPostHog()
  if (!initialized) return
  posthog.identify(email.toLowerCase(), { email: email.toLowerCase(), ...traits })
}

/**
 * Anonymous visitor id for server-side capture. Empty when PostHog is off
 * (no key, internal path, localhost, preview). Server then falls back to email.
 */
export function getVisitorDistinctId(): string {
  if (typeof window === 'undefined' || !POSTHOG_KEY) return ''
  if (!shouldCaptureAnalytics(window.location.pathname, window.location.hostname)) return ''
  initPostHog()
  if (!initialized) return ''
  try {
    return posthog.get_distinct_id() || ''
  } catch {
    return ''
  }
}

export { posthog }
