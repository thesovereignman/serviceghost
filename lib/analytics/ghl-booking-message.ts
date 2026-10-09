/**
 * LeadConnector / GoHighLevel booking widget postMessage.
 *
 * Embedded calendars (`api.leadconnectorhq.com/widget/booking/…`) stay on a
 * foreign origin, so PostHog never sees the click. The widget does broadcast
 * a completion message to the parent:
 *
 *   origin: https://api.leadconnectorhq.com
 *   data:   ['msgsndr-booking-complete', { calendarId: '…' }]
 *
 * Many GHL embeds never redirect the parent (they show a thank-you inside
 * the iframe), so this is the reliable in-page signal. The `/book/confirmed`
 * thank-you URL is the backup when Jason sets Calendar → Confirmation redirect.
 */

const GHL_HOST_SUFFIXES = [
  'leadconnectorhq.com',
  'gohighlevel.com',
  'msgsndr.com',
] as const

const BOOKING_COMPLETE_TYPES = new Set([
  'msgsndr-booking-complete',
  'booking-complete',
  'appointment-booked',
])

export function isGhlBookingOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase()
    return GHL_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
  } catch {
    return false
  }
}

function typeFromUnknown(data: unknown): string {
  if (typeof data === 'string') return data
  if (Array.isArray(data) && typeof data[0] === 'string') return data[0]
  if (data && typeof data === 'object') {
    const rec = data as Record<string, unknown>
    for (const key of ['type', 'event', 'action', 'name'] as const) {
      if (typeof rec[key] === 'string') return rec[key]
    }
  }
  return ''
}

export function isGhlBookingCompleteMessage(data: unknown): boolean {
  const type = typeFromUnknown(data).trim()
  if (BOOKING_COMPLETE_TYPES.has(type)) return true
  if (/msgsndr-booking-complete/i.test(type)) return true
  return false
}

export function extractGhlCalendarId(data: unknown): string | undefined {
  const fromRecord = (value: unknown): string | undefined => {
    if (!value || typeof value !== 'object') return undefined
    const rec = value as Record<string, unknown>
    const id = rec.calendarId ?? rec.calendar_id
    return typeof id === 'string' && id.trim() ? id.trim() : undefined
  }

  if (Array.isArray(data)) {
    for (const item of data) {
      const id = fromRecord(item)
      if (id) return id
    }
    return undefined
  }
  return fromRecord(data)
}
