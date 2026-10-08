import { describe, expect, it } from 'vitest'
import { EVENT } from '../events'
import {
  buildPosthogHtmlSnippet,
  injectPosthogSnippet,
  isLeadConnectorOrigin,
  parseBookingCompleteMessage,
  SNIPPET_MARKER,
} from '../html-snippet'

describe('html snippet', () => {
  const snippet = buildPosthogHtmlSnippet({
    apiKey: 'phc_test',
    apiHost: 'https://n.serviceghost.ai',
    distinctId: 'lead_abc',
    event: EVENT.teaser_viewed,
    properties: { lead_id: 'abc', score: 68 },
    listenForBooking: true,
  })

  it('bootstraps lead_<id> and fires the page event', () => {
    expect(snippet).toContain(SNIPPET_MARKER)
    expect(snippet).toContain('https://n.serviceghost.ai')
    expect(snippet).toContain('https://us.posthog.com')
    expect(snippet).toContain('"lead_abc"')
    expect(snippet).toContain('teaser_viewed')
    expect(snippet).toContain('msgsndr-booking-complete')
    expect(snippet).not.toMatch(/@/)
  })

  it('injects once and no-ops without a key', () => {
    const html = '<html><head></head><body></body></html>'
    const once = injectPosthogSnippet(html, {
      apiKey: 'phc_test',
      distinctId: 'lead_1',
      event: EVENT.report_viewed,
      properties: { lead_id: '1', paid: false },
    })
    expect(once).toContain(SNIPPET_MARKER)
    expect(injectPosthogSnippet(once, {
      apiKey: 'phc_test',
      distinctId: 'lead_1',
      event: EVENT.report_viewed,
      properties: { lead_id: '1', paid: false },
    })).toBe(once)
    expect(
      injectPosthogSnippet(html, {
        apiKey: '',
        distinctId: 'lead_1',
        event: EVENT.report_viewed,
        properties: { lead_id: '1', paid: false },
      })
    ).toBe(html)
  })
})

describe('booking postMessage parser', () => {
  it('accepts LeadConnector origins only', () => {
    expect(isLeadConnectorOrigin('https://api.leadconnectorhq.com')).toBe(true)
    expect(isLeadConnectorOrigin('https://link.msgsndr.com')).toBe(true)
    expect(isLeadConnectorOrigin('https://evil.example')).toBe(false)
    expect(isLeadConnectorOrigin('https://serviceghost.ai')).toBe(false)
  })

  it('reads msgsndr-booking-complete arrays and objects', () => {
    expect(parseBookingCompleteMessage(['msgsndr-booking-complete', { calendarId: 'cal_1' }])).toEqual({
      calendar_id: 'cal_1',
    })
    expect(parseBookingCompleteMessage({ type: 'msgsndr-booking-complete', calendarId: 'cal_2' })).toEqual({
      calendar_id: 'cal_2',
    })
    expect(parseBookingCompleteMessage({ hello: true })).toBeNull()
  })
})
