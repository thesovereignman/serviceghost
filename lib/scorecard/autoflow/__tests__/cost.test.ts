import { describe, expect, it } from 'vitest'
import { estimateDfsCost } from '../constants'

describe('DFS cost estimates', () => {
  it('charges organic by depth pages plus the AI Overview add-on', () => {
    expect(
      estimateDfsCost('serp/google/organic/live/advanced', [
        { keyword: 'plumber dallas', depth: 20, load_async_ai_overview: true },
      ])
    ).toBeCloseTo(0.006)
    expect(
      estimateDfsCost('serp/google/organic/live/advanced', [
        { keyword: 'Harbor HVAC Dallas', depth: 10, load_async_ai_overview: true },
      ])
    ).toBeCloseTo(0.004)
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
  })
})
