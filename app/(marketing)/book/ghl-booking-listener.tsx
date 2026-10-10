'use client'

import { useEffect } from 'react'
import {
  extractGhlCalendarId,
  isGhlBookingCompleteMessage,
  isGhlBookingOrigin,
} from '@/lib/analytics/ghl-booking-message'

/**
 * Parent-frame listener for the LeadConnector booking iframe.
 * On `msgsndr-booking-complete`, send the visitor to the noindex thank-you
 * page so `launch_call_booked` fires once with their PostHog distinct_id.
 */
export function GhlBookingListener() {
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isGhlBookingOrigin(event.origin)) return
      if (!isGhlBookingCompleteMessage(event.data)) return
      const params = new URLSearchParams()
      params.set('via', 'postmessage')
      const calendarId = extractGhlCalendarId(event.data)
      if (calendarId) params.set('cal', calendarId)
      window.location.assign(`/book/confirmed?${params.toString()}`)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return null
}
