'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { captureEvent } from '@/lib/analytics/posthog'

const FIRED_KEY = 'sg_launch_call_booked'

/**
 * Fires `launch_call_booked` once per tab. If GHL loaded this page inside
 * the booking iframe, break out to the parent so the visitor sees the full
 * thank-you (and so the event is not trapped in a cross-origin frame).
 */
export function LaunchCallBooked() {
  const searchParams = useSearchParams()

  useEffect(() => {
    try {
      if (window.self !== window.top && window.top) {
        window.top.location.replace(`/book/confirmed${window.location.search}`)
        return
      }
    } catch {
      // Cross-origin parent — fire here anyway.
    }

    try {
      if (sessionStorage.getItem(FIRED_KEY) === '1') return
      sessionStorage.setItem(FIRED_KEY, '1')
    } catch {
      // Private mode can block sessionStorage; still fire.
    }

    const via = searchParams.get('via') || 'page'
    const calendarId = searchParams.get('cal')
    captureEvent('launch_call_booked', {
      via,
      calendar_id: calendarId || undefined,
    })
  }, [searchParams])

  return null
}
