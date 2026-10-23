import { describe, expect, it } from 'vitest'
import { json, mockFetch, PIPELINE_INPUT } from './mock-network'
import { runV3Pipeline } from '../pipeline'

function gbpTask() {
  return {
    status_code: 20000,
    cost: 0.0054,
    tasks: [
      {
        status_code: 20000,
        cost: 0.0054,
        result: [
          {
            items: [
              {
                title: 'Harbor HVAC',
                place_id: 'ChIJ-test-harbor',
                is_claimed: true,
                address: '100 Main St, Dallas, TX 75201',
                phone: '+12145551212',
                category: 'HVAC contractor',
                rating: { value: 4.8, votes_count: 50 },
                total_photos: 12,
                work_hours: { monday: '9-5' },
                latitude: 32.7767,
                longitude: -96.797,
              },
            ],
          },
        ],
      },
    ],
  }
}

function reviewsGet() {
  return {
    status_code: 20000,
    cost: 0,
    tasks: [
      {
        id: 'review-task-1',
        status_code: 20000,
        cost: 0,
        result: [
          {
            reviews_count: 4,
            rating: { value: 4.8 },
            items: [
              {
                review_id: '1',
                timestamp: '2026-10-01T00:00:00.000Z',
                rating: { value: 5 },
                owner_answer: { text: 'Thanks', timestamp: '2026-10-02' },
              },
              {
                review_id: '2',
                timestamp: '2026-09-20T00:00:00.000Z',
                rating: { value: 5 },
                owner_answer: { text: 'Thank you', timestamp: '2026-09-21' },
              },
              {
                review_id: '3',
                timestamp: '2026-09-10T00:00:00.000Z',
                rating: { value: 4 },
                owner_answer: { text: 'Appreciate it', timestamp: '2026-09-11' },
              },
              {
                review_id: '4',
                timestamp: '2026-09-01T00:00:00.000Z',
                rating: { value: 5 },
                owner_answer: { text: 'Grateful', timestamp: '2026-09-02' },
              },
            ],
          },
        ],
      },
    ],
  }
}

function fetchWithGbp(opts: { reviewsReady: boolean }) {
  const urls: string[] = []
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url.includes('api.dataforseo.com')) {
      urls.push(url)
      if (url.includes('reviews/live')) {
        throw new Error('reviews/live must not be called')
      }
      if (url.includes('my_business_info')) {
        return json(gbpTask())
      }
      if (url.includes('reviews/task_post')) {
        return json({
          status_code: 20000,
          cost: 0.00375,
          tasks: [{ id: 'review-task-1', status_code: 20100, cost: 0.00375, result: null }],
        })
      }
      if (url.includes('reviews/task_get')) {
        if (!opts.reviewsReady) {
          return json({
            status_code: 20000,
            tasks: [{ id: 'review-task-1', status_code: 40602, result: null }],
          })
        }
        return json(reviewsGet())
      }
    }
    return mockFetch()(input, init)
  }) as typeof fetch
  return { fetchImpl, urls }
}

describe('Google Reviews Standard queue', () => {
  it('uses task_post plus task_get and scores owner response when the task finishes', async () => {
    const { fetchImpl, urls } = fetchWithGbp({ reviewsReady: true })
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl,
      sleep: async () => {},
      reviewsMaxWaitMs: 5,
    })
    expect(urls.some((u) => u.includes('reviews/live'))).toBe(false)
    expect(urls.some((u) => u.includes('reviews/task_post'))).toBe(true)
    expect(urls.some((u) => u.includes('reviews/task_get'))).toBe(true)
    expect(report.result.findings.ownerResponseRate.value).toBe(1)
    const owner = report.result.scores.details.reviews?.checks.find((c) => c.name === 'Owner response rate')
    expect(owner?.status).toBe('pass')
    expect(report.result.findings.reviewVelocity.value.last90Days).toBeGreaterThan(0)
  })

  it('marks owner response Not checked yet when the task cannot finish in time', async () => {
    const { fetchImpl } = fetchWithGbp({ reviewsReady: false })
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl,
      sleep: async () => {},
      reviewsMaxWaitMs: 0,
    })
    const owner = report.result.scores.details.reviews?.checks.find((c) => c.name === 'Owner response rate')
    expect(owner?.status).toBe('n/a')
    expect(report.result.findings.ownerResponseRate.source).toBe('not-checked')
    expect(report.costLog.some((e) => e.note?.includes('did not finish'))).toBe(true)
  })
})
