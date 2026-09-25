/**
 * Which calendar /book shows (founder decision D3). Only an exact
 * `?intent=assessment` opens the free 30-minute Growth Assessment; the
 * default, `?intent=job-capture` and anything else stay on the 15-minute
 * Launch Call, so every existing /book link keeps its journey (B8).
 */
export type BookingIntent = 'assessment' | 'launch-call'

export function bookingIntent(value: string | string[] | undefined): BookingIntent {
  return value === 'assessment' ? 'assessment' : 'launch-call'
}
