import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ASSESSMENT_CALENDAR_HOSTS, LAUNCH_CALL_CALENDAR_ID, getAssessmentCalendarUrl, ghlBookingCalendarId } from './urls'

const GROWTH_ID = 'GrowthAssessment30min'
const base: NodeJS.ProcessEnv = {
  NODE_ENV: 'test',
  ASSESSMENT_CALENDAR_VERIFIED: 'true',
  ASSESSMENT_CALENDAR_URL: `https://api.leadconnectorhq.com/widget/booking/${GROWTH_ID}`,
  SG_ASSESSMENT_GHL_CALENDAR_ID: GROWTH_ID,
}

test('the allowed calendar hosts are the GHL widget host and the branded booking domain', () => {
  assert.deepEqual([...ASSESSMENT_CALENDAR_HOSTS], ['api.leadconnectorhq.com', 'link.serviceghost.co'])
})

test('a verified Growth Assessment calendar on either allowed host is returned normalized', () => {
  assert.equal(getAssessmentCalendarUrl(base), `https://api.leadconnectorhq.com/widget/booking/${GROWTH_ID}`)
  assert.equal(getAssessmentCalendarUrl({ ...base, ASSESSMENT_CALENDAR_URL: `https://link.serviceghost.co/widget/booking/${GROWTH_ID}` }), `https://link.serviceghost.co/widget/booking/${GROWTH_ID}`)
  // P3: the host is normalized, so callers compare against this value, not the raw env.
  assert.equal(getAssessmentCalendarUrl({ ...base, ASSESSMENT_CALENDAR_URL: `https://API.LeadConnectorHQ.com/widget/booking/${GROWTH_ID}` }), `https://api.leadconnectorhq.com/widget/booking/${GROWTH_ID}`)
})

test('the Launch Call calendar is refused on every allowed host (D4)', () => {
  for (const host of ASSESSMENT_CALENDAR_HOSTS) {
    const url = `https://${host}/widget/booking/${LAUNCH_CALL_CALENDAR_ID}`
    assert.equal(getAssessmentCalendarUrl({ ...base, ASSESSMENT_CALENDAR_URL: url, SG_ASSESSMENT_GHL_CALENDAR_ID: LAUNCH_CALL_CALENDAR_ID }), null, url)
  }
  // An overridden Launch Call URL is refused as well.
  const override = { ...base, NEXT_PUBLIC_LAUNCH_CALL_URL: `https://link.serviceghost.co/widget/booking/${GROWTH_ID}` }
  assert.equal(getAssessmentCalendarUrl(override), null)
})

test('the calendar ID must equal SG_ASSESSMENT_GHL_CALENDAR_ID (P2)', () => {
  assert.equal(getAssessmentCalendarUrl({ ...base, SG_ASSESSMENT_GHL_CALENDAR_ID: 'DifferentCalendar' }), null)
  assert.equal(getAssessmentCalendarUrl({ ...base, SG_ASSESSMENT_GHL_CALENDAR_ID: '' }), null)
  assert.equal(getAssessmentCalendarUrl({ ...base, SG_ASSESSMENT_GHL_CALENDAR_ID: undefined }), null)
})

test('unverified, non-HTTPS, foreign-host, userinfo and slug-form URLs are refused', () => {
  for (const override of [
    { ASSESSMENT_CALENDAR_VERIFIED: 'false' },
    { ASSESSMENT_CALENDAR_VERIFIED: undefined },
    { ASSESSMENT_CALENDAR_URL: '' },
    { ASSESSMENT_CALENDAR_URL: `http://api.leadconnectorhq.com/widget/booking/${GROWTH_ID}` },
    { ASSESSMENT_CALENDAR_URL: `https://link.serviceghost.ai/widget/booking/${GROWTH_ID}` },
    { ASSESSMENT_CALENDAR_URL: `https://evil.example/widget/booking/${GROWTH_ID}` },
    { ASSESSMENT_CALENDAR_URL: `https://user:pass@api.leadconnectorhq.com/widget/booking/${GROWTH_ID}` },
    { ASSESSMENT_CALENDAR_URL: `https://link.serviceghost.co/widget/bookings/growth-assessment` },
    { ASSESSMENT_CALENDAR_URL: 'not a url' },
  ]) {
    assert.equal(getAssessmentCalendarUrl({ ...base, ...override }), null, JSON.stringify(override))
  }
})

test('ghlBookingCalendarId reads only /widget/booking/<id>', () => {
  assert.equal(ghlBookingCalendarId(`https://api.leadconnectorhq.com/widget/booking/${LAUNCH_CALL_CALENDAR_ID}`), LAUNCH_CALL_CALENDAR_ID)
  assert.equal(ghlBookingCalendarId(`https://link.serviceghost.co/widget/booking/${GROWTH_ID}/`), GROWTH_ID)
  assert.equal(ghlBookingCalendarId('https://link.serviceghost.co/widget/bookings/slug'), null)
  assert.equal(ghlBookingCalendarId('https://cal.com/someone/call'), null)
  assert.equal(ghlBookingCalendarId(undefined), null)
})
