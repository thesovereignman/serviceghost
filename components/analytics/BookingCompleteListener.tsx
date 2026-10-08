'use client'

import { useEffect } from 'react'
import { isLeadConnectorOrigin, parseBookingCompleteMessage } from '@/lib/analytics/html-snippet'
import { track } from '@/lib/analytics/posthog'

/** Origin-checked GHL widget completion (diagnostic). Server `call_booked` is PR C. */
export function BookingCompleteListener({ leadId }: { leadId?: string }) {
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isLeadConnectorOrigin(event.origin)) return
      const parsed = parseBookingCompleteMessage(event.data)
      if (!parsed) return
      track('call_booking_widget_completed', {
        calendar_id: parsed.calendar_id,
        lead_id: leadId,
      })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [leadId])

  return null
}
