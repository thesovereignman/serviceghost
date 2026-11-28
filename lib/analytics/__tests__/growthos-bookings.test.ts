import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PgDialect } from 'drizzle-orm/pg-core'
import type { SQL } from 'drizzle-orm'
import {
  GROWTHOS_CALENDAR,
  GROWTHOS_CALENDARS,
  GROWTHOS_COMPANY,
  GROWTHOS_LOCATION,
  GROWTHOS_WIDGET_URL,
  updateReportBookingLinks,
} from '../booking/calendar'
import { firstBookingReference } from '../booking/context'
import { normalizeAppointment, syncGrowthOsBookings } from '../booking/sync'
import { campaignCron } from '../campaign-cron'

const mocks = vi.hoisted(() => ({ execute: vi.fn(), send: vi.fn() }))
vi.mock('@/db', () => ({
  db: {
    execute: mocks.execute,
    transaction: async (work: (tx: unknown) => unknown) => work({ execute: mocks.execute }),
  },
}))
vi.mock('../campaign-sink', () => ({ sendCampaignEvent: mocks.send }))

const time = '2026-11-28T00:00:00.000Z'
const row = {
  id: 'sample-appointment',
  calendarId: GROWTHOS_CALENDAR,
  locationId: GROWTHOS_LOCATION,
  contactId: 'sample-contact',
  startTime: '2026-11-30T00:00:00Z',
  dateAdded: time,
  dateUpdated: time,
  appointmentStatus: 'confirmed',
  notes: 'PRIVATE NOTES',
  title: 'PRIVATE TITLE',
}
const ref = 'dff69900-80f0-45f6-9bb1-9b35a41bb22d'
const attribution = { utmContent: 'sgb_' + ref, medium: 'calendar', mediumId: GROWTHOS_CALENDAR }

function fixture() {
  let current = [row]
  let companyId = GROWTHOS_COMPANY
  let missing = false
  const states = new Map<string, Record<string, unknown>>()
  const dialect = new PgDialect()
  mocks.execute.mockImplementation(async (statement: SQL) => {
    const { sql, params: p } = dialect.sqlToQuery(statement)
    if (/select \* from sg_booking_state where appointment_id/i.test(sql))
      return states.has(String(p[0])) ? [states.get(String(p[0]))] : []
    if (/select \* from sg_booking_state where scheduled_for/i.test(sql)) return [...states.values()]
    if (/SELECT source, medium/.test(sql))
      return p[0] === ref
        ? [{ source: 'meta', medium: 'paid_social', campaign: '123456789012345', basis: 'tagged' }]
        : []
    if (/insert into sg_booking_state/i.test(sql)) {
      const [
        appointment_id,
        contact_key,
        revision,
        version,
        booked_at,
        source_updated_at,
        scheduled_for,
        status,
        labels,
        calendar_id,
      ] = p
      states.set(String(appointment_id), {
        appointment_id,
        contact_key,
        revision,
        version,
        booked_at,
        source_updated_at,
        scheduled_for,
        status,
        calendar_id,
        labels: labels ? JSON.parse(String(labels)) : null,
      })
    }
    return []
  })
  const fetchMock = vi.fn(async (url: string) => {
    const path = new URL(url)
    if (path.pathname === '/locations/' + GROWTHOS_LOCATION)
      return Response.json({ location: { id: GROWTHOS_LOCATION, companyId } })
    if (Object.keys(GROWTHOS_CALENDARS).some((id) => path.pathname === '/calendars/' + id))
      return Response.json({
        calendar: { id: path.pathname.split('/').pop(), locationId: GROWTHOS_LOCATION },
      })
    if (path.pathname === '/calendars/events') {
      expect(Object.keys(GROWTHOS_CALENDARS)).toContain(path.searchParams.get('calendarId'))
      expect(path.searchParams.get('locationId')).toBe(GROWTHOS_LOCATION)
      return Response.json({
        events: current.filter((r) => r.calendarId === path.searchParams.get('calendarId')),
      })
    }
    if (path.pathname === '/contacts/' + row.contactId)
      return Response.json({
        contact: { id: row.contactId, locationId: GROWTHOS_LOCATION, attributionSource: attribution },
      })
    if (path.pathname === '/calendars/events/appointments/' + row.id && missing)
      return new Response(null, { status: 404 })
    throw Error('Unexpected fixture endpoint')
  })
  vi.stubGlobal('fetch', fetchMock)
  return {
    update: (r: (typeof row)[]) => {
      current = r
    },
    setMissing: () => {
      missing = true
    },
    useCompany: (id: string) => {
      companyId = id
    },
    fetchMock,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('GROWTHOS_SERVICEGHOST_BOOKINGS_PIT', 'scoped-test-token')
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(time)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('GrowthOS booking outcomes', () => {
  it('opens the GrowthOS audit calendar on archived reports, preserving other embedded content', async () => {
    const old = 'https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi'
    const html =
      '<iframe src="' +
      old +
      '?embed=true"></iframe><a href="' +
      old +
      '">book</a><iframe src="https://example.org/widget"></iframe>'
    expect(updateReportBookingLinks(html)).toBe(
      '<iframe src="/api/campaign-tracking/booking-embed"></iframe><a href="https://serviceghost.ai/book">book</a><iframe src="https://example.org/widget"></iframe>',
    )
    const { GET } = await import('@/app/api/campaign-tracking/booking-embed/route')
    const response = await GET(new Request('https://serviceghost.ai/api/campaign-tracking/booking-embed'))
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe(GROWTHOS_WIDGET_URL + '?embed=true')
    expect(mocks.execute).not.toHaveBeenCalled()
  })
  it('requires the original calendar-specific reference', () => {
    expect(firstBookingReference(attribution, GROWTHOS_CALENDAR)).toBe(ref)
    expect(
      firstBookingReference({ ...attribution, mediumId: 'another-calendar' }, GROWTHOS_CALENDAR),
    ).toBeNull()
    expect(firstBookingReference({ ...attribution, medium: 'survey' }, GROWTHOS_CALENDAR)).toBeNull()
    expect(
      firstBookingReference({ ...attribution, utmContent: 'adcreative01' }, GROWTHOS_CALENDAR),
    ).toBeNull()
  })
  it('bounds source scope and treats unknown statuses and deletes explicitly', () => {
    expect(() => normalizeAppointment({ ...row, locationId: 'legacy-location' })).toThrow('SCOPE_MISMATCH')
    expect(() => normalizeAppointment({ ...row, calendarId: 'another-calendar' })).toThrow('SCOPE_MISMATCH')
    expect(normalizeAppointment({ ...row, appointmentStatus: 'no-show' }).status).toBe('noshow')
    expect(normalizeAppointment({ ...row, appointmentStatus: 'new status' }).status).toBe('unknown')
    expect(normalizeAppointment({ ...row, deleted: true }).status).toBe('deleted')
  })
  it.each(['4U7OsA9YtQCwdeFkCADe', 'unrelated-agency'])(
    'refuses a migrated location served by another agency (%s)',
    async (company) => {
      const source = fixture()
      source.useCompany(company)
      await expect(syncGrowthOsBookings()).rejects.toThrow('LOCATION_SCOPE_MISMATCH')
      expect(source.fetchMock).toHaveBeenCalledTimes(1)
      expect(mocks.send).not.toHaveBeenCalled()
    },
  )
  it('skips blocked-time rows while reporting actual appointments returned by the same scoped API', async () => {
    const source = fixture()
    source.update([{ ...row, id: 'calendar-block', contactId: '', appointmentStatus: '' }, row])
    expect(await syncGrowthOsBookings()).toMatchObject({
      appointments: 1,
      emitted: 1,
      non_appointment_rows: 6,
    })
    expect(mocks.send).toHaveBeenCalledTimes(1)
    expect(mocks.send.mock.lastCall?.[0].properties.appointment_status).toBe('confirmed')
  })
  it('deduplicates overlapping windows and retries, preserves attribution across revisions and rejects older state', async () => {
    const source = fixture()
    expect(await syncGrowthOsBookings()).toMatchObject({ appointments: 1, emitted: 1 })
    expect(await syncGrowthOsBookings()).toMatchObject({ appointments: 1, emitted: 0 })
    const updated = { ...row, dateUpdated: '2026-11-28T01:00:00Z', appointmentStatus: 'canceled' }
    source.update([updated])
    expect(await syncGrowthOsBookings()).toMatchObject({ appointments: 1, emitted: 1 })
    source.update([row])
    expect(await syncGrowthOsBookings()).toMatchObject({ appointments: 1, emitted: 0 })
    const [first, second] = mocks.send.mock.calls.map(([event]) => event)
    expect(first.properties).toMatchObject({
      appointment_status: 'confirmed',
      utm_source: 'meta',
      utm_campaign: '123456789012345',
      attribution_status: 'matched_contact_acquisition',
      state_version: 1,
    })
    expect(second.properties).toMatchObject({
      appointment_key: first.properties.appointment_key,
      appointment_status: 'cancelled',
      state_version: 2,
    })
    for (const sensitive of [row.id, row.contactId, row.notes, row.title, ref])
      expect(JSON.stringify(first)).not.toContain(sensitive)
    expect(first.uuid).not.toBe(second.uuid)
    source.update([])
    source.setMissing()
    expect(await syncGrowthOsBookings()).toMatchObject({ appointments: 0, emitted: 1 })
    expect(mocks.send.mock.lastCall?.[0].properties).toMatchObject({
      appointment_status: 'source_unavailable',
      state_version: 3,
    })
  })
  it('preserves distinct calendar identity and never reuses acquisition across calendars', async () => {
    const source = fixture()
    await syncGrowthOsBookings()
    source.update([{ ...row, calendarId: 'vdq0RZxVwmv08PhDhyXk', dateUpdated: '2026-11-28T01:00:00Z' }])
    expect(await syncGrowthOsBookings()).toMatchObject({ appointments: 1, emitted: 1 })
    const properties = mocks.send.mock.lastCall?.[0].properties
    expect(properties).toMatchObject({
      calendar_id: 'vdq0RZxVwmv08PhDhyXk',
      calendar_name: 'Service Ghost Appointments',
      attribution_status: 'unmatched',
      state_version: 2,
    })
    expect(properties.utm_campaign).toBeUndefined()
  })
  it('replays the same event UUID when delivery fails before state commit', async () => {
    fixture()
    mocks.send.mockRejectedValueOnce(Error('sink unavailable'))
    await expect(syncGrowthOsBookings()).rejects.toThrow('sink unavailable')
    await syncGrowthOsBookings()
    expect(mocks.send.mock.calls[0][0].uuid).toBe(mocks.send.mock.calls[1][0].uuid)
  })
  it('rejects public and preview poll invocations', async () => {
    const run = vi.fn()
    const url = 'https://serviceghost.ai/api/campaign-tracking/bookings'
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('CRON_SECRET', 'known-test-secret-with-16-plus-characters')
    expect((await campaignCron(new Request(url), 'bookings', run)).status).toBe(401)
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(
      (
        await campaignCron(
          new Request(url, { headers: { authorization: 'Bearer ' + process.env.CRON_SECRET } }),
          'bookings',
          run,
        )
      ).status,
    ).toBe(401)
    expect(run).not.toHaveBeenCalled()
  })
})
