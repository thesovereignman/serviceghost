'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { captureFirstTouchInBrowser } from '@/lib/analytics/first-touch'
import {
  initPostHog,
  isPostHogReady,
  posthog,
  POSTHOG_KEY,
} from '@/lib/analytics/posthog'

/**
 * Defer PostHog until idle / first interaction so analytics stay off the LCP path.
 */
function useDeferredPostHogInit() {
  useEffect(() => {
    captureFirstTouchInBrowser()
    if (!POSTHOG_KEY) return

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
  }, [])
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
    const id = window.setInterval(() => {
      if (isPostHogReady()) {
        setReadyTick((n) => n + 1)
        window.clearInterval(id)
      }
    }, 400)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!POSTHOG_KEY || !pathname || !isPostHogReady()) return
    const qs = searchParams?.toString()
    const url = qs
      ? `${window.location.origin}${pathname}?${qs}`
      : `${window.location.origin}${pathname}`
    posthog.capture('$pageview', { $current_url: url })
  }, [pathname, searchParams, readyTick])

  return null
}
