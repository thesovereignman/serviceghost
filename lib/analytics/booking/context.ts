import { randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { acquisitionLabels, type RevenueAttribution } from '../stripe-attribution'
import type { FirstTouchAttribution } from '../first-touch'
import { GROWTHOS_CALENDAR, isGrowthOsCalendar } from './calendar'

type GhlAttribution = { utmContent?: string; medium?: string; mediumId?: string; url?: string }
const REF = /^sgb_([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/

export function firstBookingReference(
  source: GhlAttribution | null | undefined,
  calendarId: string,
): string | null {
  // The contact's first attribution is immutable. Ignore the mutable last touch.
  if (!source || typeof source.utmContent !== 'string') return null
  const ref = REF.exec(source.utmContent)?.[1]
  if (
    !ref ||
    !isGrowthOsCalendar(calendarId) ||
    source.mediumId !== calendarId ||
    source.medium?.toLowerCase() !== 'calendar'
  )
    return null
  return ref
}

export async function createBookingReference(touch: FirstTouchAttribution | null) {
  const labels = acquisitionLabels(touch)
  const acquired = Date.parse(touch?.captured_at || '')
  const now = Date.now()
  if (!labels || !Number.isFinite(acquired) || acquired > now + 5000 || acquired < now - 90 * 86400000)
    return null
  const id = randomUUID()
  const { db } = await import('@/db')
  await db.execute(sql`INSERT INTO sg_booking_context (id,acquired_at,calendar_id,source,medium,campaign,basis)
    VALUES (${id},${new Date(Math.min(acquired, now)).toISOString()},${GROWTHOS_CALENDAR},${labels.source},${labels.medium},${labels.campaign},${labels.basis})`)
  return { reference: 'sgb_' + id, source: labels.source, medium: labels.medium, campaign: labels.campaign }
}

export async function bookingLabels(
  reference: string | null,
  bookedAt: string,
  calendarId: string,
  db: Pick<typeof import('@/db').db, 'execute'>,
): Promise<RevenueAttribution | null> {
  if (!reference) return null
  const rows =
    await db.execute<RevenueAttribution>(sql`SELECT source, medium, campaign, basis FROM sg_booking_context
    WHERE id=${reference} AND calendar_id=${calendarId} AND issued_at <= ${bookedAt}::timestamptz
      AND acquired_at >= ${bookedAt}::timestamptz - interval '90 days'`)
  return rows[0] ?? null
}
