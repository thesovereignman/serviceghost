'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initPostHog, isPostHogReady, posthog, POSTHOG_KEY } from '@/lib/analytics/posthog'
import { isSafePublicTrackingUrl } from '@/lib/analytics/internal'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'
import { captureClientReferenceIdInBrowser } from '@/lib/analytics/first-touch'

/** Defer the first SDK load, then capture each eligible App Router navigation once. */
export function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const consent = useOptionalTrackingConsent()
  const lastLocation = useRef<string | null>(null)

  useEffect(() => {
    // Capture a consented cross-site referral before the deferred PostHog load,
    // including when a prior first-touch cookie already exists.
    if (consent === 'granted') captureClientReferenceIdInBrowser()
    if (!POSTHOG_KEY || !pathname) return
    const { search, hostname, origin } = window.location
    if (consent !== 'granted' || !isSafePublicTrackingUrl(pathname, search, hostname)) {
      lastLocation.current = null
      if (isPostHogReady() && !posthog.has_opted_out_capturing()) posthog.opt_out_capturing()
      return
    }
    const locationKey = pathname + search
    const capture = () => {
      if (lastLocation.current === locationKey) return
      initPostHog()
      if (!isPostHogReady()) return
      if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing({ captureEventName: false })
      posthog.capture('$pageview', { $current_url: origin + pathname })
      lastLocation.current = locationKey
    }
    if (isPostHogReady()) {
      capture()
      return
    }

    function onReady() {
      cleanup()
      capture()
    }
    const idleId = typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(onReady, { timeout: 3500 })
      : null
    const timeoutId = window.setTimeout(onReady, 3500)
    window.addEventListener('pointerdown', onReady, { once: true, passive: true })
    window.addEventListener('keydown', onReady, { once: true })
    window.addEventListener('scroll', onReady, { once: true, passive: true })
    function cleanup() {
      window.removeEventListener('pointerdown', onReady)
      window.removeEventListener('keydown', onReady)
      window.removeEventListener('scroll', onReady)
      window.clearTimeout(timeoutId)
      if (idleId != null) window.cancelIdleCallback(idleId)
    }
    return cleanup
  }, [pathname, searchParams, consent])

  return null
}
