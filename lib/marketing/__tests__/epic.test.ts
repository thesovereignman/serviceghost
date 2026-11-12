import { describe, expect, it } from 'vitest'
import { buildEpicAttribution, epicAttributionNote, EPIC_ATTRIBUTION_DEFAULTS } from '@/lib/marketing/epic'

describe('EPIC campaign attribution', () => {
  it('uses server campaign defaults without browser tracking', () => {
    expect(buildEpicAttribution()).toEqual(EPIC_ATTRIBUTION_DEFAULTS)
  })

  it('preserves explicit safe UTMs ahead of first-touch values and fills only missing values', () => {
    expect(buildEpicAttribution(
      { utm_source: 'contra_costa_tv', utm_content: 'interview', landing_path: '/other' },
      { utm_source: 'prior', utm_medium: 'referral' },
    )).toEqual({
      ...EPIC_ATTRIBUTION_DEFAULTS,
      utm_source: 'contra_costa_tv', utm_medium: 'referral', utm_content: 'interview',
    })
  })

  it('rejects email, phone, URL, timestamp and referrer payloads before durable notes', () => {
    const note = epicAttributionNote({
      utm_source: 'person@example.com', utm_medium: '4155551234',
      utm_campaign: 'https://example.com/name', captured_at: 'person@example.com',
      landing_path: '/person@example.com', referrer: 'https://example.com/?email=person@example.com',
    })
    expect(note).toBe(`EPIC listener campaign: ${JSON.stringify(EPIC_ATTRIBUTION_DEFAULTS)}`)
  })
})
