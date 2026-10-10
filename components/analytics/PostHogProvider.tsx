'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import {
  initPostHog,
  isPostHogReady,
  posthog,
  POSTHOG_KEY,
} from '@/lib/analytics/posthog'
import { shouldCaptureAnalytics } from '@/lib/analytics/internal'

/**
 * Defer PostHog until idle / first interaction so analytics stay off the LCP path.
 */
function useDeferredPostHogInit() {
  const pathname = usePathname()
  useEffect(() => {
    if (!POSTHOG_KEY) return
    if (typeof window === 'undefined') return
    if (!shouldCaptureAnalytics(pathname || window.location.pathname, window.location.hostname)) {
      return
    }

    let done = false
    const run = () => {
      if (done) return
      done = true
      initPostHog()
      cleanup()
    }

    const onInteract = () => run()
    const idleId =
      typeof window !== 'undefined' && 'requestIdleCallback' in window
        ? window.requestIdleCallback(() => run(), { timeout: 4000 })
        : null
    const timeoutId = window.setTimeout(run, 3500)

    window.addEventListener('pointerdown', onInteract, { once: true, passive: true })
    window.addEventListener('keydown', onInteract, { once: true })
    window.addEventListener('scroll', onInteract, { once: true, passive: true })

    function cleanup() {
      window.removeEventListener('pointerdown', onInteract)
      window.removeEventListener('keydown', onInteract)
      window.removeEventListener('scroll', onInteract)
      window.clearTimeout(timeoutId)
      if (idleId != null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId)
      }
    }

    return cleanup
  }, [pathname])
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useDeferredPostHogInit()
  return <>{children}</>
}

/** Manual $pageview for App Router SPA navigations — waits until PostHog is ready. */
export function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [readyTick, setReadyTick] = useState(0)

  useEffect(() => {
    if (!POSTHOG_KEY) return
    if (!shouldCaptureAnalytics(pathname, typeof window !== 'undefined' ? window.location.hostname : undefined)) {
      return
    }
    const id = window.setInterval(() => {
      if (isPostHogReady()) {
        setReadyTick((n) => n + 1)
        window.clearInterval(id)
      }
    }, 400)
    return () => window.clearInterval(id)
  }, [pathname])

  useEffect(() => {
    if (!POSTHOG_KEY || !pathname || !isPostHogReady()) return
    if (!shouldCaptureAnalytics(pathname, window.location.hostname)) return
    const qs = searchParams?.toString()
    const url = qs
      ? `${window.location.origin}${pathname}?${qs}`
      : `${window.location.origin}${pathname}`
    posthog.capture('$pageview', { $current_url: url })
  }, [pathname, searchParams, readyTick])

  return null
}
