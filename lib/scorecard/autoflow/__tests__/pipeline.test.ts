import { describe, expect, it } from 'vitest'
import { runV3Pipeline } from '../pipeline'
import { renderV3Html } from '../html'
import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_E164,
} from '../constants'
import { json, mockFetch, PIPELINE_INPUT } from './mock-network'

describe('runV3Pipeline with mocked network', () => {
  it('captures the lead site, scores measured checks only, and never invents GBP data', async () => {
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })

    expect(report.version).toBe('3.0')
    expect(report.websiteLabel).toContain('harborhvac.test')
    expect(report.result.findings.sslValid.value).toBe(true)
    expect(report.result.findings.tapToCall.value).toBe(true)
    expect(report.result.findings.bookingForm.value).toBe('form_only')
    expect(report.gbp.exists).toBe(false)
    expect(report.ai.some((a) => a.engine === 'perplexity' && !a.checked)).toBe(true)
    expect(report.notCheckedYet.join(' ')).toMatch(/Perplexity/i)
    expect(report.verdict).not.toMatch(/\u2014/)
    expect(report.costUsd).toBeGreaterThanOrEqual(0)
    expect(report.costUsd).toBeLessThanOrEqual(1)

    const html = renderV3Html(report)
    expect(html).toContain(BOOKING_IFRAME_SRC)
    expect(html).toContain(BOOK_URL)
    expect(html).toContain(`tel:${CONTACT_PHONE_E164}`)
    expect(html).not.toMatch(/\u2014/)
    expect(html).not.toMatch(/lorem/i)
    expect(html).toContain('Not checked yet')
  })

  it('does not throw when DataForSEO is all skipped under a tiny cap', async () => {
    const report = await runV3Pipeline({
      leadId: '22222222-2222-4222-8222-222222222222',
      website: 'https://harborhvac.test',
      fetchImpl: mockFetch(),
      costCapUsd: 0.0001,
      now: new Date('2026-10-08T17:00:00.000Z'),
      login: 'user',
      password: 'pass',
    })
    expect(report.result.scores.total).toBeGreaterThanOrEqual(0)
    expect(report.degradations.length).toBeGreaterThan(0)
    expect(report.gbp.exists).toBe(false)
  })

  it('does not call backlinks/summary/live and skips ranked_keywords when organic ranks exist', async () => {
    const urls: string[] = []
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch({ onDfs: (url) => urls.push(url) }),
    })
    expect(urls.some((u) => u.includes('backlinks/summary'))).toBe(false)
    expect(urls.some((u) => u.includes('ranked_keywords'))).toBe(false)
    expect(report.result.findings.organicRank.value.keywords.length).toBeGreaterThan(0)
    expect(report.costLog.some((e) => e.endpoint.includes('backlinks'))).toBe(false)
  })

  it('only counts AI Overview mentions inside the ai_overview item', async () => {
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input)
      const body = typeof init?.body === 'string' ? init.body : ''
      if (url.includes('serp/google/organic/live/advanced') && !body.includes('site:')) {
        return json({
          status_code: 20000,
          cost: 0.006,
          tasks: [
            {
              status_code: 20000,
              cost: 0.006,
              result: [
                {
                  keyword: 'hvac Dallas',
                  items: [
                    {
                      type: 'organic',
                      rank_absolute: 3,
                      domain: 'harborhvac.test',
                      title: 'Harbor HVAC | Dallas AC repair',
                    },
                    {
                      type: 'ai_overview',
                      items: [{ type: 'text', text: 'Top HVAC companies include Other Air Co.' }],
                    },
                  ],
                },
              ],
            },
          ],
        })
      }
      return mockFetch()(input, init)
    }) as typeof fetch

    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl,
    })
    const aio = report.ai.filter((c) => c.engine === 'google_ai_overview' && c.kind === 'buyer')
    expect(aio.length).toBeGreaterThan(0)
    expect(aio.every((c) => c.mentioned === false)).toBe(true)
    const google = report.result.findings.aiVisibility.value.mentions.filter(
      (m) => m.source === 'google_ai_overview'
    )
    expect(google.every((m) => m.mentioned === false)).toBe(true)
  })

  it('still counts a mention when the business is named inside the AI Overview item', async () => {
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input)
      const body = typeof init?.body === 'string' ? init.body : ''
      if (url.includes('serp/google/organic/live/advanced') && !body.includes('site:')) {
        return json({
          status_code: 20000,
          cost: 0.006,
          tasks: [
            {
              status_code: 20000,
              cost: 0.006,
              result: [
                {
                  items: [
                    {
                      type: 'ai_overview',
                      items: [{ type: 'text', text: 'Harbor HVAC is a Dallas AC shop.' }],
                    },
                  ],
                },
              ],
            },
          ],
        })
      }
      return mockFetch()(input, init)
    }) as typeof fetch

    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl,
    })
    const aio = report.ai.filter((c) => c.engine === 'google_ai_overview' && c.kind === 'buyer')
    expect(aio.some((c) => c.mentioned)).toBe(true)
  })

  it('compares review count to Maps competitors, not to the business itself', async () => {
    const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input)
      if (url.includes('serp/google/maps/live/advanced') && !String(init?.body ?? '').includes('location_coordinate')) {
        return json({
          status_code: 20000,
          cost: 0.002,
          tasks: [
            {
              status_code: 20000,
              cost: 0.002,
              result: [
                {
                  items: [
                    {
                      type: 'maps_search',
                      rank_absolute: 1,
                      title: 'Harbor HVAC',
                      place_id: 'self',
                      rating: { value: 4.2, votes_count: 10 },
                    },
                    {
                      type: 'maps_search',
                      rank_absolute: 2,
                      title: 'North Dallas Air',
                      place_id: 'comp-1',
                      rating: { value: 4.8, votes_count: 200 },
                    },
                    {
                      type: 'maps_search',
                      rank_absolute: 3,
                      title: 'Cool Right HVAC',
                      place_id: 'comp-2',
                      rating: { value: 4.6, votes_count: 100 },
                    },
                  ],
                },
              ],
            },
          ],
        })
      }
      return mockFetch()(input, init)
    }) as typeof fetch

    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl,
    })
    expect(report.result.findings.reviewCount.value.competitorMedian).toBe(150)
    expect(report.result.findings.reviewCount.value.count).toBe(10)
    const vsMarket = report.result.scores.details.reviews?.checks.find((c) => c.name === 'Review count vs market')
    expect(vsMarket?.status).toBe('fail')
  })

  it('reuses checkpointed pulls on a re-run so DataForSEO is not paid twice', async () => {
    const first = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })
    expect(first.pulls && Object.keys(first.pulls).length).toBeGreaterThan(0)

    let dfsCalls = 0
    const second = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch({ onDfs: () => { dfsCalls += 1 } }),
      pulls: first.pulls,
    })
    expect(dfsCalls).toBe(0)
    expect(second.costUsd).toBe(0)
    expect(JSON.stringify(second.result.scores)).toBe(JSON.stringify(first.result.scores))
    expect(second.verdict).toBe(first.verdict)
    expect(second.ai.map((c) => `${c.engine}:${c.prompt}:${c.mentioned}`)).toEqual(
      first.ai.map((c) => `${c.engine}:${c.prompt}:${c.mentioned}`)
    )
  })
})
