import { describe, expect, it } from 'vitest'
import {
  FULL_PLAN,
  LEAN_PLAN,
  LEGACY_PLAN,
  STANDARD_PLAN,
  planForTier,
  tierForTrigger,
} from '../tiers'

describe('SEO data tiers', () => {
  it('maps triggers to lean / standard / full', () => {
    expect(tierForTrigger('scraped')).toBe('lean')
    expect(tierForTrigger('inbound')).toBe('standard')
    expect(tierForTrigger('booked_call')).toBe('full')
    expect(tierForTrigger('paid_report')).toBe('full')
  })

  it('lean is GBP + Maps×3 + organic+AIO×3 + ChatGPT×4 + backlinks + domain rank + Lighthouse', () => {
    expect(LEAN_PLAN).toMatchObject({
      preferQueued: true,
      gbpInfo: true,
      mapsTop20: 3,
      organicAio: 3,
      chatgptBuyer: 4,
      chatgptBrand: false,
      gemini: 0,
      perplexity: 0,
      reviewsOwn: false,
      reviewsCompetitors: 0,
      siteDirectories: false,
      gridKeywords: 0,
      gbpUpdates: false,
      backlinksOwn: true,
      domainRankOwn: true,
      lighthousePages: 1,
    })
  })

  it('standard adds brand, Gemini, Perplexity, reviews×4, site:, ranked keywords 100, grid×1, GBP updates', () => {
    expect(STANDARD_PLAN).toMatchObject({
      chatgptBrand: true,
      gemini: 5,
      perplexity: 5,
      reviewsOwn: true,
      reviewsCompetitors: 3,
      siteDirectories: true,
      rankedKeywordsLimit: 100,
      rankedKeywordsOnlyIfOrganicEmpty: false,
      gridKeywords: 1,
      gbpUpdates: true,
    })
  })

  it('full adds extra grids, competitor backlinks/rank, referring domains, keyword overview, Lighthouse sample', () => {
    expect(FULL_PLAN).toMatchObject({
      gridKeywords: 3,
      competitorBacklinks: 3,
      competitorDomainRank: 3,
      referringDomainsLimit: 100,
      keywordOverviewCount: 6,
      lighthousePages: 5,
      lighthouseDevices: 2,
    })
  })

  it('flag-off legacy plan stays live (not queued) and skips the new Labs/backlinks extras', () => {
    expect(LEGACY_PLAN.preferQueued).toBe(false)
    expect(LEGACY_PLAN.backlinksOwn).toBe(false)
    expect(LEGACY_PLAN.gbpUpdates).toBe(false)
    expect(planForTier('lean').name).toBe('lean')
  })
})
