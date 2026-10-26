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
 * page for a clear user confirmation. A signed GHL appointment outcome is
 * still required before counting a booked call.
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
      // Full navigation unloads optional scripts before this excluded URL.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/book/confirmed?${params.toString()}`)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return null
}
