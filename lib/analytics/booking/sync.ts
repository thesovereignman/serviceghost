import { createHash } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { sendCampaignEvent } from '../campaign-sink'
import { GHL_API_BASE } from '@/lib/ghl/client'
import { GROWTHOS_CALENDARS, GROWTHOS_COMPANY, GROWTHOS_LOCATION, isGrowthOsCalendar } from './calendar'
import { bookingLabels, firstBookingReference } from './context'
import type { RevenueAttribution } from '../stripe-attribution'

const DAY = 86400000
const statuses = new Set([
  'new',
  'confirmed',
  'cancelled',
  'showed',
  'noshow',
  'invalid',
  'active',
  'completed',
])
type SourceEvent = {
  id: string
  locationId: string
  calendarId: string
  contactId: string
  dateAdded: string
  dateUpdated: string
  startTime: string
  appointmentStatus: string
  deleted?: boolean
}
type SourceContact = {
  id: string
  locationId: string
  attributionSource?: Parameters<typeof firstBookingReference>[0]
}
type Stored = {
  calendar_id: string
  appointment_id: string
  contact_key: string
  revision: string
  version: number
  status: string
  booked_at: Date | string
  scheduled_for: Date | string
  source_updated_at: Date | string
  labels: RevenueAttribution | null
}
type Normalized = {
  calendarId: string
  id: string
  contactId: string
  booked: string
  updated: string
  slot: string
  status: string
}

export function appointmentKey(value: string) {
  const bytes = createHash('sha256')
    .update('serviceghost.growthos.booking.v1:' + value)
    .digest()
    .subarray(0, 16)
  bytes[6] = (bytes[6] & 15) | 80
  bytes[8] = (bytes[8] & 63) | 128
  const s = bytes.toString('hex')
  return [s.slice(0, 8), s.slice(8, 12), s.slice(12, 16), s.slice(16, 20), s.slice(20)].join('-')
}

function iso(value: string | Date) {
  if (!value || !Number.isFinite(new Date(value).getTime())) throw Error('GHL_INVALID_TIMESTAMP')
  return new Date(value).toISOString()
}

export function normalizeAppointment(e: SourceEvent): Normalized {
  if (!e.id || !e.contactId || !isGrowthOsCalendar(e.calendarId) || e.locationId !== GROWTHOS_LOCATION)
    throw Error('GHL_APPOINTMENT_SCOPE_MISMATCH')
  let status = String(e.appointmentStatus).toLowerCase().replace(/[-_ ]/g, '')
  if (status === 'canceled') status = 'cancelled'
  if (status === 'show') status = 'showed'
  if (!statuses.has(status)) status = 'unknown'
  return {
    id: e.id,
    calendarId: e.calendarId,
    contactId: e.contactId,
    booked: iso(e.dateAdded),
    updated: iso(e.dateUpdated),
    slot: iso(e.startTime),
    status: e.deleted ? 'deleted' : status,
  }
}

async function read<T>(path: string, optional = false): Promise<T | null> {
  const token = process.env.GROWTHOS_SERVICEGHOST_BOOKINGS_PIT
  if (!token) throw Error('GHL_BOOKINGS_TOKEN_MISSING')
  const res = await fetch(GHL_API_BASE + path, {
    headers: { Authorization: 'Bearer ' + token, Version: 'v3', Accept: 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  })
  if (res.status === 404 && optional) return null
  if (!res.ok) throw Error('GHL_SOURCE_HTTP_' + res.status)
  return res.json() as Promise<T>
}

async function resolveContact(
  contactId: string,
  bookedAt: string,
  calendarId: string,
  db: Pick<typeof import('@/db').db, 'execute'>,
) {
  const result = await read<{ contact: SourceContact }>('/contacts/' + encodeURIComponent(contactId), true)
  if (!result) return null
  if (result.contact?.id !== contactId || result.contact.locationId !== GROWTHOS_LOCATION)
    throw Error('GHL_CONTACT_SCOPE_MISMATCH')
  return bookingLabels(
    firstBookingReference(result.contact.attributionSource, calendarId),
    bookedAt,
    calendarId,
    db,
  )
}

async function publish(e: Normalized, version: number, labels: RevenueAttribution | null) {
  const key = appointmentKey(e.id)
  await sendCampaignEvent({
    uuid: appointmentKey(
      JSON.stringify([
        e.id,
        version,
        e.calendarId,
        e.status,
        e.updated,
        e.slot,
        labels?.source,
        labels?.medium,
        labels?.campaign,
        labels?.basis,
      ]),
    ),
    event: 'ghl_appointment_state',
    timestamp: e.updated,
    properties: {
      distinct_id: 'sg_booking_' + key,
      $process_person_profile: false,
      source: 'growthos_ghl',
      environment: 'production',
      appointment_key: key,
      appointment_status: e.status,
      booked_at: e.booked,
      scheduled_for: e.slot,
      source_updated_at: e.updated,
      state_version: version,
      calendar_id: e.calendarId,
      calendar_name: GROWTHOS_CALENDARS[e.calendarId],
      location_id: GROWTHOS_LOCATION,
      attribution_status: labels ? 'matched_contact_acquisition' : 'unmatched',
      attribution_basis: labels?.basis ?? 'unknown',
      ...(labels
        ? { utm_source: labels.source, utm_medium: labels.medium, utm_campaign: labels.campaign }
        : {}),
    },
  })
}

// Take the per-appointment lock before choosing the delivery version. If PostHog
// accepts a batch but the transaction rolls back, the retry sends the same UUID.
async function record(e: Normalized, readLabels: boolean, fallbackContactKey?: string) {
  const { db } = await import('@/db')
  const contactKey = fallbackContactKey ?? appointmentKey('contact:' + e.contactId)
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${'sg_booking_' + e.id}))`)
    const [prior] = await tx.execute<Stored>(sql`select * from sg_booking_state where appointment_id=${e.id}`)
    if (prior && Date.parse(e.updated) < new Date(prior.source_updated_at).getTime()) return false
    const revision = [e.calendarId, contactKey, e.booked, e.updated, e.slot, e.status].join('|')
    let labels = prior?.calendar_id === e.calendarId && prior.contact_key === contactKey ? prior.labels : null
    // A contact's first attribution may be populated just after the appointment.
    // Keep the source join open for the first day and freeze it once matched.
    const canRetry = !prior || Date.parse(e.booked) > Date.now() - DAY
    if (prior?.revision === revision && (labels || !canRetry || !readLabels)) return false
    if (!labels && readLabels) labels = await resolveContact(e.contactId, e.booked, e.calendarId, tx)
    if (prior?.revision === revision && !labels) return false
    const version = (prior?.version ?? 0) + 1
    await publish(e, version, labels)
    await tx.execute(sql`insert into sg_booking_state
      (appointment_id,contact_key,revision,version,booked_at,source_updated_at,scheduled_for,status,labels,calendar_id)
      values (${e.id},${contactKey},${revision},${version},${e.booked},${e.updated},${e.slot},${e.status},${labels ? JSON.stringify(labels) : null}::jsonb,${e.calendarId})
      on conflict (appointment_id) do update set calendar_id=excluded.calendar_id,contact_key=excluded.contact_key,revision=excluded.revision,
      version=excluded.version,booked_at=excluded.booked_at,source_updated_at=excluded.source_updated_at,
      scheduled_for=excluded.scheduled_for,status=excluded.status,labels=excluded.labels,reported_at=now()`)
    return true
  })
}

export async function syncGrowthOsBookings() {
  const location = await read<{ location: { id: string; companyId?: string } }>(
    '/locations/' + GROWTHOS_LOCATION,
  )
  if (location?.location?.id !== GROWTHOS_LOCATION || location.location.companyId !== GROWTHOS_COMPANY)
    throw Error('GHL_LOCATION_SCOPE_MISMATCH')
  const { db } = await import('@/db')
  const now = Date.now(),
    start = now - 90 * DAY,
    end = now + 90 * DAY
  const revisions = new Map<string, Normalized>()
  let nonAppointmentRows = 0
  for (const calendarId of Object.keys(GROWTHOS_CALENDARS)) {
    const calendar = await read<{ calendar: { id: string; locationId: string } }>('/calendars/' + calendarId)
    if (calendar?.calendar?.id !== calendarId || calendar.calendar.locationId !== GROWTHOS_LOCATION)
      throw Error('GHL_CALENDAR_SCOPE_MISMATCH')
    for (let from = start; from < end; from += 30 * DAY) {
      const params = new URLSearchParams({
        locationId: GROWTHOS_LOCATION,
        calendarId: calendarId,
        startTime: String(from),
        endTime: String(Math.min(end, from + 30 * DAY) - 1),
      })
      const result = await read<{ events: SourceEvent[] }>('/calendars/events?' + params)
      if (!Array.isArray(result?.events)) throw Error('GHL_EVENTS_RESPONSE_INVALID')
      for (const row of result.events) {
        // Availability and blocked-time rows have no customer booking to report.
        // A previously observed appointment still gets its authenticated detail check below.
        if (!row?.contactId || !row.appointmentStatus) {
          nonAppointmentRows++
          continue
        }
        if (row.calendarId !== calendarId) throw Error('GHL_APPOINTMENT_SCOPE_MISMATCH')
        const e = normalizeAppointment(row),
          existing = revisions.get(e.id)
        if (!existing || e.updated >= existing.updated) revisions.set(e.id, e)
      }
    }
  }
  let emitted = 0
  for (const e of revisions.values()) if (await record(e, true)) emitted++

  // A move outside the window, deletion or transfer can remove a previously
  // known event from the list. Recheck its trusted record rather than counting
  // an old confirmation forever or assuming a missing row is a cancellation.
  const known =
    await db.execute<Stored>(sql`select * from sg_booking_state where scheduled_for>=${new Date(start).toISOString()}
    and scheduled_for<=${new Date(end).toISOString()} and status not in ('deleted','source_unavailable','moved_calendar')`)
  for (const prior of known) {
    if (revisions.has(prior.appointment_id)) continue
    const detail = await read<{ event: SourceEvent }>(
      '/calendars/events/appointments/' + encodeURIComponent(prior.appointment_id),
      true,
    )
    if (
      detail &&
      (detail.event?.id !== prior.appointment_id || detail.event.locationId !== GROWTHOS_LOCATION)
    )
      throw Error('GHL_DETAIL_SCOPE_MISMATCH')
    if (
      detail?.event.contactId &&
      detail.event.appointmentStatus &&
      isGrowthOsCalendar(detail.event.calendarId)
    ) {
      if (await record(normalizeAppointment(detail.event), true)) emitted++
    } else {
      const e = {
        id: prior.appointment_id,
        calendarId: prior.calendar_id,
        contactId: '',
        booked: iso(prior.booked_at),
        updated: detail ? iso(detail.event.dateUpdated) : iso(prior.source_updated_at),
        slot: iso(prior.scheduled_for),
        status: detail?.event.deleted
          ? 'deleted'
          : detail && !isGrowthOsCalendar(detail.event.calendarId)
            ? 'moved_calendar'
            : 'source_unavailable',
      }
      if (await record(e, false, prior.contact_key)) emitted++
    }
  }
  return {
    source: 'growthos_ghl',
    company: location.location.companyId,
    location: GROWTHOS_LOCATION,
    calendars: Object.keys(GROWTHOS_CALENDARS),
    appointments: revisions.size,
    non_appointment_rows: nonAppointmentRows,
    emitted,
  }
}
