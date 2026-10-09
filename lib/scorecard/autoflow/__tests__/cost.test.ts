import { describe, expect, it } from 'vitest'
import { estimateDfsCost } from '../constants'

describe('DFS cost estimates (OpenSEO price table)', () => {
  it('charges organic depth 20 + AI Overview live at $0.0055 (extra page 75%)', () => {
    expect(
      estimateDfsCost('serp/google/organic/live/advanced', [
        { keyword: 'plumber dallas', depth: 20, load_async_ai_overview: true },
      ])
    ).toBeCloseTo(0.0055)
    expect(
      estimateDfsCost('serp/google/organic/live/advanced', [
        { keyword: 'Harbor HVAC Dallas', depth: 10, load_async_ai_overview: true },
      ])
    ).toBeCloseTo(0.004)
  })

  it('prices the matching queued organic call cheaper than live', () => {
    expect(
      estimateDfsCost('serp/google/organic/task_post', [
        { keyword: 'plumber dallas', depth: 20, load_async_ai_overview: true },
      ])
    ).toBeCloseTo(0.00165)
  })

  it('multiplies site: searches by 5', () => {
    expect(
      estimateDfsCost('serp/google/organic/live/advanced', [
        { keyword: 'site:yelp.com "Harbor HVAC" Dallas', depth: 10 },
      ])
    ).toBeCloseTo(0.01)
  })

  it('prices ranked keywords with the per-item adder', () => {
    expect(
      estimateDfsCost('dataforseo_labs/google/ranked_keywords/live', [{ target: 'x.com', limit: 10 }])
    ).toBeCloseTo(0.0132)
    expect(
      estimateDfsCost('dataforseo_labs/google/ranked_keywords/live', [{ target: 'x.com', limit: 100 }])
    ).toBeCloseTo(0.024)
  })

  it('prices GBP updates priority and Maps grid priority per point', () => {
    expect(
      estimateDfsCost('business_data/google/my_business_updates/task_post', [{ place_id: 'x', depth: 20 }])
    ).toBeCloseTo(0.006)
    expect(
      estimateDfsCost(
        'serp/google/maps/task_post',
        Array.from({ length: 25 }, () => ({ keyword: 'hvac', priority: 2 }))
      )
    ).toBeCloseTo(0.03)
  })
})
