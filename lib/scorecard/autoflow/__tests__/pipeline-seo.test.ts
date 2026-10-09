import { afterEach, describe, expect, it } from 'vitest'
import { renderV3Html } from '../html'
import { runV3Pipeline } from '../pipeline'
import { json, PIPELINE_INPUT } from './mock-network'

function envelope(endpointHint: string, extra: Record<string, unknown> = {}) {
  const id = `task-${endpointHint.replace(/[^a-z0-9]+/gi, '-').slice(0, 24)}`
  return {
    status_code: 20000,
    cost: extra.cost ?? 0.001,
    tasks: [
      {
        id,
        status_code: extra.status_code ?? 20000,
        cost: extra.cost ?? 0.001,
        result: extra.result ?? [{ items: extra.items ?? [], items_count: 0 }],
        data: extra.data ?? {},
      },
    ],
  }
}

function mapsWithCompetitors() {
  return envelope('maps', {
    cost: 0.0006,
    items: [
      {
        type: 'maps_search',
        rank_absolute: 1,
        place_id: 'ChIJ-self',
        title: 'Harbor HVAC',
        domain: 'harborhvac.test',
        rating: { value: 4.8, votes_count: 40 },
        total_photos: 8,
        is_claimed: true,
      },
      {
        type: 'maps_search',
        rank_absolute: 2,
        place_id: 'ChIJ-comp-a',
        title: 'North Dallas Air',
        domain: 'northdallasair.test',
        rating: { value: 4.6, votes_count: 120 },
        total_photos: 20,
      },
      {
        type: 'maps_search',
        rank_absolute: 3,
        place_id: 'ChIJ-comp-b',
        title: 'Cool Right HVAC',
        domain: 'coolright.test',
        rating: { value: 4.4, votes_count: 80 },
        total_photos: 12,
      },
      {
        type: 'maps_search',
        rank_absolute: 4,
        place_id: 'ChIJ-comp-c',
        title: 'Summit Mechanical',
        domain: 'summitmech.test',
        rating: { value: 4.5, votes_count: 60 },
        total_photos: 9,
      },
    ],
  })
}

function mockSeoFetch() {
  const urls: string[] = []
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url.includes('dns.google')) {
      return json({ Status: 0, Answer: [] })
    }
    if (url.startsWith('http://')) {
      return new Response('', { status: 301, headers: { location: url.replace('http://', 'https://') } })
    }
    if (url.includes('api.dataforseo.com')) {
      urls.push(url)
      if (url.includes('reviews/live')) {
        throw new Error('reviews/live must not be called')
      }
      if (url.includes('task_post')) {
        const posted = envelope(url, { status_code: 20100, cost: 0.0012, result: null })
        return json(posted)
      }
      if (url.includes('maps') && (url.includes('task_get') || url.includes('live'))) {
        return json(mapsWithCompetitors())
      }
      if (url.includes('reviews/task_get')) {
        return json(
          envelope('reviews-get', {
            cost: 0,
            result: [
              {
                reviews_count: 12,
                rating: { value: 4.6 },
                items: [
                  {
                    review_id: 'r1',
                    timestamp: '2026-10-01T00:00:00.000Z',
                    rating: { value: 5 },
                    owner_answer: { text: 'Thanks' },
                  },
                ],
              },
            ],
          })
        )
      }
      if (url.includes('my_business_updates/task_get')) {
        return json(
          envelope('updates-get', {
            items: [{ timestamp: '2026-10-01T00:00:00.000Z' }, { timestamp: '2026-09-20T00:00:00.000Z' }],
          })
        )
      }
      if (url.includes('my_business_info')) {
        return json(
          envelope('gbp', {
            cost: 0.0054,
            items: [
              {
                title: 'Harbor HVAC',
                place_id: 'ChIJ-self',
                is_claimed: true,
                address: '100 Main St, Dallas, TX 75201',
                phone: '+12145551212',
                category: 'HVAC contractor',
                rating: { value: 4.8, votes_count: 40 },
                total_photos: 8,
                work_hours: { monday: '9-5' },
                latitude: 32.7767,
                longitude: -96.797,
              },
            ],
          })
        )
      }
      if (url.includes('domain_rank_overview')) {
        return json(
          envelope('rank', {
            cost: 0.01212,
            items: [{ metrics: { organic: { count: 42, etv: 1200 } } }],
          })
        )
      }
      if (url.includes('backlinks/summary')) {
        return json(envelope('backlinks', { cost: 0.024, result: [{ referring_domains: 18 }] }))
      }
      if (url.includes('ranked_keywords')) {
        return json(
          envelope('ranked', {
            cost: 0.024,
            items: [{ keyword: 'hvac dallas' }, { keyword: 'ac repair dallas' }],
          })
        )
      }
      if (url.includes('keyword_overview')) {
        return json(
          envelope('kw', {
            items: [{ keyword: 'hvac dallas', keyword_info: { search_volume: 2400 } }],
          })
        )
      }
      if (url.includes('referring_domains')) {
        return json(envelope('rd', { items: [{ domain: 'a.com' }] }))
      }
      return json(envelope(url, { items: [] }))
    }
    const html = `<!doctype html><html><head>
      <title>Harbor HVAC | Dallas</title>
      <meta name="viewport" content="width=device-width">
      </head><body>
      <header><a href="tel:+12145551212">Call</a></header>
      <h1>Dallas AC repair</h1>
      <a href="/ac-repair">AC repair</a>
      <form><input name="email"><button>Get a quote</button></form>
      Dallas, TX 75201
      </body></html>`
    return new Response(html, { status: 200, headers: { 'content-type': 'text/html' } })
  }) as typeof fetch
  return { fetchImpl, urls }
}

const SEO_INPUT = {
  ...PIPELINE_INPUT,
  sleep: async () => {},
  reviewsMaxWaitMs: 5,
  queuedMaxWaitMs: 5,
}

describe('Phase 2a SEO data (flag off by default)', () => {
  afterEach(() => {
    delete process.env.SCORECARD_SEO_DATA_ENABLED
  })

  it('does not call domain_rank_overview or backlinks when the flag is off', async () => {
    const { fetchImpl, urls } = mockSeoFetch()
    const report = await runV3Pipeline({
      ...SEO_INPUT,
      fetchImpl,
      seoDataEnabled: false,
    })
    expect(report.seoExtras).toBeNull()
    expect(urls.some((u) => u.includes('domain_rank_overview'))).toBe(false)
    expect(urls.some((u) => u.includes('backlinks/summary'))).toBe(false)
    expect(urls.some((u) => u.includes('reviews/live'))).toBe(false)
    expect(report.costUsd).toBeLessThanOrEqual(1)
  })
})

describe('Phase 2a SEO data lean', () => {
  it('uses queued SERP, pulls backlinks + domain rank, skips reviews live and Gemini', async () => {
    const { fetchImpl, urls } = mockSeoFetch()
    const report = await runV3Pipeline({
      ...SEO_INPUT,
      fetchImpl,
      seoDataEnabled: true,
      trigger: 'scraped',
    })
    expect(report.seoExtras?.enabled).toBe(true)
    expect(report.seoExtras?.tier).toBe('lean')
    expect(urls.some((u) => u.includes('reviews/live'))).toBe(false)
    expect(urls.some((u) => u.includes('organic/task_post'))).toBe(true)
    expect(urls.some((u) => u.includes('organic/live/advanced'))).toBe(false)
    expect(urls.some((u) => u.includes('domain_rank_overview'))).toBe(true)
    expect(urls.some((u) => u.includes('backlinks/summary'))).toBe(true)
    expect(urls.some((u) => u.includes('gemini'))).toBe(false)
    expect(urls.some((u) => u.includes('reviews/task_post'))).toBe(false)
    expect(report.costUsd).toBeLessThanOrEqual(1)
    const html = renderV3Html(report)
    expect(html).toContain('New check, not scored yet')
    expect(html).toContain('New SEO checks')
    const posts = report.result.scores.details.googleBusinessProfile?.checks.find(
      (c) => c.name === 'Posts (last 30 days)'
    )
    expect(posts?.status).toBe('n/a')
  })
})

describe('Phase 2a SEO data standard (inbound)', () => {
  it('queues reviews for the business plus competitors and keeps new metrics unscored', async () => {
    const { fetchImpl, urls } = mockSeoFetch()
    const report = await runV3Pipeline({
      ...SEO_INPUT,
      fetchImpl,
      seoDataEnabled: true,
      trigger: 'inbound',
    })
    expect(report.seoExtras?.tier).toBe('standard')
    expect(urls.some((u) => u.includes('reviews/live'))).toBe(false)
    expect(urls.some((u) => u.includes('reviews/task_post'))).toBe(true)
    expect(urls.some((u) => u.includes('my_business_updates/task_post'))).toBe(true)
    expect(urls.filter((u) => u.includes('reviews/task_post')).length).toBeGreaterThanOrEqual(1)
    expect(report.seoExtras?.checks.every((c) => c.note === 'New check, not scored yet')).toBe(true)
    expect(report.result.scores.details.reviews?.checks.find((c) => c.name === 'New reviews (90 days)')?.status).toBe(
      'n/a'
    )
    expect(report.result.scores.details.onlineFootprint?.checks.find((c) => c.name === 'Domain authority')?.status).toBe(
      'n/a'
    )
    expect(
      report.result.scores.details.websiteQuality?.checks.find((c) => c.name === 'Tech basics (no broken links)')
        ?.status
    ).toBe('n/a')
    expect(report.costUsd).toBeLessThanOrEqual(1)
    expect(renderV3Html(report)).toContain('New check, not scored yet')
  })
})

describe('Phase 2a SEO data full', () => {
  it('adds competitor backlinks, keyword overview, and stays under the $1 cap', async () => {
    const { fetchImpl, urls } = mockSeoFetch()
    const report = await runV3Pipeline({
      ...SEO_INPUT,
      fetchImpl,
      seoDataEnabled: true,
      trigger: 'booked_call',
    })
    expect(report.seoExtras?.tier).toBe('full')
    expect(urls.some((u) => u.includes('keyword_overview'))).toBe(true)
    expect(urls.some((u) => u.includes('referring_domains'))).toBe(true)
    expect(report.costUsd).toBeLessThanOrEqual(1)
    expect(report.seoExtras?.checks.some((c) => c.id === 'ranked_keywords_traffic')).toBe(true)
    expect(report.seoExtras?.checks.some((c) => c.id === 'broken_links')).toBe(true)
  })
})
