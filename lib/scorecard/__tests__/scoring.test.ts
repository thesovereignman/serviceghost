/**
 * Unit tests for the Ultimate Scorecard scoring engine
 */

import { describe, it, expect } from 'vitest'
import { scoreUltimate } from '../scoring'
import type { ScorecardFindings } from '../types'

const T = { source: 'test', fetchedAt: '2026-10-08', confidence: 'high' as const }

function createMockFindings(overrides: Partial<ScorecardFindings> = {}): ScorecardFindings {
  const base: ScorecardFindings = {
    tapToCall: { value: false, ...T },
    bookingForm: { value: 'none', ...T },
    chatWidget: { value: false, ...T },
    clearOffer: { value: 'none', ...T },
    mobilePerformance: { value: 90, ...T },
    coreWebVitals: { value: { lcp: 2000, inp: 150, cls: 0.05 }, ...T },
    sslValid: { value: true, ...T },
    mobileFriendly: { value: true, ...T },
    techBasics: { value: { cms: 'WordPress', brokenLinks: 0 }, ...T },
    gbpExists: { value: 'claimed', ...T },
    gbpCategories: { value: { primary: 'Plumber', secondary: ['HVAC', 'Electrician'] }, ...T },
    gbpHours: { value: true, ...T },
    gbpPhotos: { value: 30, ...T },
    gbpPosts: { value: 'last_30', ...T },
    gbpDetails: { value: { description: true, website: true, services: true }, ...T },
    reviewCount: { value: { count: 50, competitorMedian: 40 }, ...T },
    starRating: { value: 4.8, ...T },
    reviewVelocity: { value: { last90Days: 10, competitorMedian: 8 }, ...T },
    ownerResponseRate: { value: 0.9, ...T },
    mapPackRank: { value: { keywords: [{ keyword: 'test', rank: 2 }], avgRank: 2, checkedDepth: 20 }, ...T },
    organicRank: { value: { keywords: [{ keyword: 'test', rank: 5 }], hasTop10: true, hasTop20: true, checkedDepth: 20 }, ...T },
    napConsistency: { value: { sources: [], mismatches: 0 }, ...T },
    servicePages: { value: 10, ...T },
    citations: { value: { checked: ['Yelp', 'BBB', 'Angi', 'Nextdoor', 'Facebook', 'Apple Maps'], found: ['Yelp', 'BBB', 'Angi', 'Nextdoor', 'Facebook', 'Apple Maps'], total: 6 }, ...T },
    socialAccounts: { value: { accounts: [{ platform: 'FB', url: '', lastPost: '2026-10-01' }, { platform: 'IG', url: '', lastPost: '2026-10-05' }], activeCount: 2 }, ...T },
    schemaMarkup: { value: true, ...T },
    domainAuthority: { value: { domains: 100, competitorMedian: 80 }, ...T },
    aiVisibility: { value: { mentions: [
      { source: 'google_ai_overview', query: 'test1', mentioned: true },
      { source: 'google_ai_overview', query: 'test2', mentioned: true },
      { source: 'openai', query: 'test3', mentioned: true },
      { source: 'openai', query: 'test4', mentioned: true },
    ], totalMentions: 4 }, ...T },
    emailAuth: { value: { spf: true, dkim: true, dmarc: true }, ...T },
    tracking: { value: ['GA4', 'GTM'], ...T },
    paidAds: { value: true, ...T },
    competitors: [],
  }
  return { ...base, ...overrides }
}

describe('scoreUltimate', () => {
  it('scores a fully passing measured scorecard 100 without redistributing n/a points into categories', () => {
    const result = scoreUltimate(createMockFindings({
      tapToCall: { value: true, ...T },
      bookingForm: { value: 'form_and_booking', ...T },
      chatWidget: { value: true, ...T },
      clearOffer: { value: 'both', ...T },
    }))

    expect(result.jobCapture).toBe(14)
    expect(result.details.jobCapture.max).toBe(25)
    expect(result.details.jobCapture.measuredMax).toBe(14)
    expect(result.aiVisibility).toBe(18)
    expect(result.googleBusinessProfile).toBe(12)
    expect(result.websiteQuality).toBe(13)
    expect(result.reviews).toBe(10)
    expect(result.localVisibility).toBe(11)
    expect(result.onlineFootprint).toBe(7)
    expect(result.marketingSignals).toBe(4)
    expect(result.earned).toBe(89)
    expect(result.measuredMax).toBe(89)
    expect(result.total).toBe(100)
    expect(result.grade).toBe('Strong')
  })

  it('returns null for a fully unmeasured category and leaves it out of the total', () => {
    const result = scoreUltimate(createMockFindings({
      mobilePerformance: { value: null, ...T },
      coreWebVitals: { value: null, ...T },
      sslValid: { value: null, ...T },
      mobileFriendly: { value: null, ...T },
      techBasics: { value: { cms: null, brokenLinks: null }, ...T },
    }))
    expect(result.websiteQuality).toBeNull()
    expect(result.details.websiteQuality.measuredMax).toBe(0)
    expect(result.details.websiteQuality.checks.every(c => c.status === 'n/a')).toBe(true)
    expect(result.measuredMax).toBeLessThan(100)
    expect(result.total).toBeGreaterThan(0)
    expect(result.total).toBeLessThanOrEqual(100)
  })

  it('never awards points to n/a checks', () => {
    const result = scoreUltimate(createMockFindings())
    expect(result.jobCapture).toBe(0)
    for (const check of result.details.jobCapture.checks.filter(c => c.status === 'n/a')) {
      expect(check.points).toBe(0)
    }
  })

  it('gives an unclaimed listing 1 of the 4 claimed-profile points', () => {
    const result = scoreUltimate(createMockFindings({
      gbpExists: { value: 'unclaimed', ...T },
      gbpCategories: { value: { primary: null, secondary: [] }, ...T },
      gbpHours: { value: false, ...T },
      gbpPhotos: { value: 0, ...T },
      gbpPosts: { value: 'none', ...T },
      gbpDetails: { value: { description: false, website: false, services: false }, ...T },
    }))
    const claimed = result.details.googleBusinessProfile.checks.find(c => c.id === 'gbpClaimed')
    expect(claimed?.points).toBe(1)
    expect(claimed?.status).toBe('warn')
    expect(result.googleBusinessProfile).toBe(1)
  })

  it('scores zero AI mentions as 0', () => {
    const result = scoreUltimate(createMockFindings({
      aiVisibility: { value: { mentions: [
        { source: 'google_ai_overview', query: 'test1', mentioned: false },
        { source: 'google_ai_overview', query: 'test2', mentioned: false },
        { source: 'openai', query: 'test3', mentioned: false },
        { source: 'openai', query: 'test4', mentioned: false },
      ], totalMentions: 0 }, ...T },
    }))
    expect(result.aiVisibility).toBe(0)
  })

  it('fails the review-count check when APT has 0 vs a competitor median of 13', () => {
    const result = scoreUltimate(createMockFindings({
      reviewCount: { value: { count: 0, competitorMedian: 13, competitorCounts: [13, 1, 93] }, ...T },
    }))
    const countCheck = result.details.reviews.checks.find(c => c.id === 'reviewCount')
    expect(countCheck?.points).toBe(0)
    expect(countCheck?.status).toBe('fail')
    expect(countCheck?.detail).toContain('0 reviews vs. 13')
  })

  describe('Acceptance: only measured checks count', () => {
    it('excludes unmeasured checks from a partially measured category', () => {
      const result = scoreUltimate(createMockFindings({
        tapToCall: { value: false, ...T },
        bookingForm: { value: 'form_only', ...T },
        chatWidget: { value: true, ...T },
        clearOffer: { value: 'one', ...T },
      }))
      expect(result.jobCapture).toBe(6)
      expect(result.details.jobCapture.measuredMax).toBe(14)
      expect(result.details.jobCapture.max).toBe(25)
      const na = result.details.jobCapture.checks.filter(c => c.status === 'n/a')
      expect(na.map(c => c.name)).toEqual(['After-hours call test', 'How fast a form gets a reply'])
    })

    it('does not award points when the competitor median is 0 and the business also has 0', () => {
      const result = scoreUltimate(createMockFindings({
        reviewVelocity: { value: { last90Days: 0, competitorMedian: 0 }, ...T },
      }))
      const velocity = result.details.reviews.checks.find(c => c.id === 'reviewVelocity')
      expect(velocity?.status).toBe('n/a')
      expect(velocity?.points).toBe(0)
    })

    it('treats an unknown competitor median as n/a', () => {
      const result = scoreUltimate(createMockFindings({
        reviewCount: { value: { count: 0, competitorMedian: null }, ...T },
        reviewVelocity: { value: { last90Days: 0, competitorMedian: null }, ...T },
      }))
      expect(result.details.reviews.checks.find(c => c.id === 'reviewCount')?.status).toBe('n/a')
      expect(result.details.reviews.checks.find(c => c.id === 'reviewVelocity')?.status).toBe('n/a')
    })

    it('rescales only at the total, leaving category scores as raw earned points', () => {
      const result = scoreUltimate(createMockFindings({
        aiVisibility: { value: { mentions: [
          { source: 'google_ai_overview', query: 'test1', mentioned: false },
          { source: 'google_ai_overview', query: 'test2', mentioned: false },
        ], totalMentions: 0 }, ...T },
        tapToCall: { value: false, ...T },
        bookingForm: { value: 'form_only', ...T },
        chatWidget: { value: true, ...T },
        clearOffer: { value: 'one', ...T },
      }))
      expect(result.aiVisibility).toBe(0)
      expect(result.jobCapture).toBe(6)
      expect(result.total).toBeGreaterThan(0)
      expect(result.total).toBeLessThan(100)
    })
  })
})
