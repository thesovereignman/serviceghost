import { afterEach, describe, expect, it, vi } from 'vitest'
import { json, mockFetch, PIPELINE_INPUT } from './mock-network'
import * as publicNetwork from '@/lib/security/public-network'
import { runV3Pipeline } from '../pipeline'
import { renderV3Html } from '../html'
import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_E164,
} from '../constants'

afterEach(() => { vi.restoreAllMocks() })

describe('runV3Pipeline with mocked network', () => {
  it('captures the lead site, scores measured checks only, and never invents GBP data', async () => {
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })

    expect(report.version).toBe('3.0')
    expect(report.websiteLabel).toContain('harborhvac.test')
    expect(report.result.findings.sslValid.value).toBe(true)
    expect(report.site?.htmlAvailable).toBe(true)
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

describe('website inspection availability reaches scoring and report copy', () => {
  const htmlFindings = [
    'tapToCall', 'bookingForm', 'chatWidget', 'clearOffer', 'mobileFriendly',
    'schemaMarkup', 'tracking', 'paidAds', 'servicePages',
  ] as const
  const htmlChecks = [
    'Tap-to-call above the fold', 'Quote/booking form', 'Chat/text widget',
    'Clear offer + CTA', 'Mobile-friendly', 'Schema markup',
    'Tracking (GA4/GTM/pixel)', 'Paid ads presence',
  ]

  it.each(['Non-public website address blocked', 'Website response exceeds byte limit', 'Website request timed out'])('leaves failed inspection unmeasured: %s', async (message) => {
    vi.spyOn(publicNetwork, 'fetchPublicWebsite').mockRejectedValue(new publicNetwork.PublicNetworkError(message))
    const report = await runV3Pipeline({ ...PIPELINE_INPUT, fetchImpl: mockFetch() })
    expect(report.site?.htmlAvailable).toBe(false)
    for (const key of [...htmlFindings, 'sslValid'] as const) {
      expect(report.result.findings[key]).toMatchObject({ value: null, source: 'not-checked' })
    }
    expect(report.result.findings.techBasics.source).toBe('not-checked')
    const checks = Object.values(report.result.scores.details).flatMap((category) => category.checks)
    for (const name of [...htmlChecks, 'SSL valid + HTTPS redirect']) {
      expect(checks.find((check) => check.name === name), name).toMatchObject({ status: 'n/a' })
    }
    expect(report.findings.some((finding) => /No tap-to-call|no quote form/i.test(`${finding.title} ${finding.fact}`))).toBe(false)
    expect(report.verdict).not.toMatch(/phone number|no form|not secure|cannot tap to call/i)
    expect(report.plan.some((step) => step.title === 'Give buyers a way to reach you')).toBe(false)
    expect(report.notCheckedYet).toContain('Homepage fetch')
    expect(report.notCheckedYet).toContain('Tap-to-call above the fold')
  })

  it.each([404, 503])('does not score an HTTP %s error page as missing website features', async (status) => {
    vi.spyOn(publicNetwork, 'fetchPublicWebsite').mockResolvedValue({
      url: 'https://harborhvac.test/', status, headers: new Headers({ 'content-type': 'text/html' }), body: '<h1>Error page</h1>',
    })
    const report = await runV3Pipeline({ ...PIPELINE_INPUT, fetchImpl: mockFetch() })
    expect(report.site?.htmlAvailable).toBe(false)
    expect(report.site?.h1).toBeNull()
    for (const key of htmlFindings) expect(report.result.findings[key].value).toBeNull()
    // The completed HTTPS connection is still separate certificate evidence.
    expect(report.result.findings.sslValid.value).toBe(true)
    expect(report.plan.some((step) => step.title === 'Give buyers a way to reach you')).toBe(false)
  })

  it('retains a real certificate failure without inferring missing HTML features', async () => {
    vi.spyOn(publicNetwork, 'fetchPublicWebsite').mockRejectedValue(Object.assign(new Error('Expired certificate'), { code: 'CERT_HAS_EXPIRED' }))
    const report = await runV3Pipeline({ ...PIPELINE_INPUT, fetchImpl: mockFetch() })
    expect(report.result.findings.sslValid).toMatchObject({ value: false, source: 'https-fetch' })
    for (const key of htmlFindings) expect(report.result.findings[key].value).toBeNull()
    expect(report.result.scores.details.websiteQuality.checks.find((check) => check.name === 'SSL valid + HTTPS redirect')?.status).toBe('fail')
  })

  it('leaves compressed responses unmeasured when decoding is unavailable', async () => {
    vi.spyOn(publicNetwork, 'fetchPublicWebsite').mockResolvedValue({
      url: 'https://harborhvac.test/', status: 200,
      headers: new Headers({ 'content-type': 'text/html', 'content-encoding': 'br' }), body: 'compressed bytes',
    })
    const report = await runV3Pipeline({ ...PIPELINE_INPUT, fetchImpl: mockFetch() })
    expect(report.site?.htmlAvailable).toBe(false)
    for (const key of htmlFindings) expect(report.result.findings[key].value).toBeNull()
    expect(report.plan.some((step) => step.title === 'Give buyers a way to reach you')).toBe(false)
  })

  it('keeps the combined SSL/redirect check unknown if the HTTP probe fails', async () => {
    vi.spyOn(publicNetwork, 'fetchPublicWebsite').mockImplementation(async (url) => {
      if (url.startsWith('http:')) throw new Error('Connection timeout')
      return { url, status: 200, headers: new Headers(), body: '<html><header><a href="tel:2145551212">Call us</a></header></html>' }
    })
    const report = await runV3Pipeline({ ...PIPELINE_INPUT, fetchImpl: mockFetch() })
    expect(report.site).toMatchObject({ htmlAvailable: true, sslValid: true, httpsRedirect: null })
    expect(report.result.findings.sslValid).toMatchObject({ value: null, source: 'not-checked' })
    expect(report.result.findings.tapToCall.value).toBe(true)
  })

  it('still records measured negatives and recommends a fix after a successful HTML inspection', async () => {
    vi.spyOn(publicNetwork, 'fetchPublicWebsite').mockResolvedValue({
      url: 'https://harborhvac.test/', status: 200, headers: new Headers({ 'content-type': 'text/html' }), body: '<html><title>Harbor HVAC</title><body>Welcome</body></html>',
    })
    const report = await runV3Pipeline({ ...PIPELINE_INPUT, fetchImpl: mockFetch() })
    expect(report.site?.htmlAvailable).toBe(true)
    expect(report.result.findings.tapToCall).toMatchObject({ value: false, source: 'html:tel' })
    expect(report.result.findings.bookingForm).toMatchObject({ value: 'none', source: 'html:form' })
    expect(report.result.findings.mobileFriendly).toMatchObject({ value: false, source: 'html:viewport' })
    expect(report.result.scores.details.jobCapture.checks.find((check) => check.name === 'Tap-to-call above the fold')?.status).toBe('fail')
    expect(report.plan.some((step) => step.title === 'Give buyers a way to reach you')).toBe(true)
  })
})
