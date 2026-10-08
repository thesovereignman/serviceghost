/**
 * Unit tests for Ultimate Scorecard scoring engine
 */

import { describe, it, expect } from 'vitest'
import { scoreUltimate } from '../scoring'
import type { ScorecardFindings } from '../types'

function createMockFindings(overrides: Partial<ScorecardFindings> = {}): ScorecardFindings {
  const base: ScorecardFindings = {
    // A. Job Capture
    tapToCall: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    bookingForm: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    chatWidget: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    clearOffer: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // B. Website Quality
    mobilePerformance: { value: 85, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    coreWebVitals: { value: { lcp: 2.0, inp: 150, cls: 0.05, passed: 3 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    sslValid: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    mobileFriendly: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    techBasics: { value: { cms: 'WordPress', brokenLinks: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // C. GBP
    gbpExists: { value: 'claimed' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpCategories: { value: { primary: 'Plumber', secondary: ['HVAC', 'Electrician'] }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpHours: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpPhotos: { value: 30, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpPosts: { value: 'last_30' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpDetails: { value: { description: true, website: true, services: true }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // D. Reviews
    reviewCount: { value: { count: 50, competitorMedian: 40 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    starRating: { value: 4.8, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    reviewVelocity: { value: { last90Days: 10, competitorMedian: 8 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    ownerResponseRate: { value: 0.9, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // E. Local Visibility
    mapPackRank: { value: { keywords: [{ keyword: 'test', rank: 2 }], avgRank: 2 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    organicRank: { value: { keywords: [{ keyword: 'test', rank: 5 }], hasTop10: true, hasTop20: true }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    napConsistency: { value: { sources: [], mismatches: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    servicePages: { value: 10, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // F. Online Footprint
    citations: { value: { found: ['Yelp', 'BBB', 'Angi', 'Nextdoor', 'Facebook', 'Apple Maps'], total: 6 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    socialAccounts: { value: { accounts: [{ platform: 'FB', url: '', lastPost: '2026-10-01', followers: 100 }, { platform: 'IG', url: '', lastPost: '2026-10-05', followers: 200 }], activeCount: 2 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    schemaMarkup: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    domainAuthority: { value: { domains: 100, competitorMedian: 80 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // H. AI Visibility
    aiVisibility: { value: { mentions: [
      { source: 'google_ai_overview' as const, query: 'test1', mentioned: true },
      { source: 'google_ai_overview' as const, query: 'test2', mentioned: true },
      { source: 'openai' as const, query: 'test3', mentioned: true },
      { source: 'openai' as const, query: 'test4', mentioned: true },
    ], totalMentions: 4 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    // G. Marketing
    emailAuth: { value: { spf: true, dkim: true, dmarc: true }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    tracking: { value: ['GA4', 'GTM'], source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    paidAds: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    
    competitors: [],
  }
  
  return { ...base, ...overrides }
}

describe('scoreUltimate', () => {
  it('should score a perfect scorecard correctly without redistribution', () => {
    // Use a properly passing scorecard with all checks measured
    const findings = createMockFindings({
      tapToCall: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      bookingForm: { value: 'form_and_booking' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      chatWidget: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      clearOffer: { value: 'both' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    // With new scoring: no redistribution at category level, only at total level
    // Perfect pass with Phase 3 n/a should score high
    expect(result.total).toBeGreaterThanOrEqual(70)
    expect(['Strong', 'Leaking']).toContain(result.grade)
    expect(result.aiVisibility).toBe(18)
    expect(result.jobCapture).toBeGreaterThan(0)
    expect(result.googleBusinessProfile).toBe(12)
    expect(result.websiteQuality).toBeGreaterThan(0)
    expect(result.reviews).toBe(10)
    expect(result.localVisibility).toBe(11)
    expect(result.onlineFootprint).toBe(7)
    expect(result.marketingSignals).toBe(4)
  })
  
  it('should return null for fully unmeasured categories', () => {
    const findings = createMockFindings({
      // All Website Quality checks are n/a
      mobilePerformance: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      coreWebVitals: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      sslValid: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      mobileFriendly: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      techBasics: { value: { cms: null, brokenLinks: null }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    // Website Quality should be null (unmeasured)
    expect(result.websiteQuality).toBeNull()
    
    // Total should be rescaled from remaining categories
    expect(result.total).toBeGreaterThan(0)
    expect(result.total).toBeLessThanOrEqual(100)
  })
  
  it('should never give points to n/a checks', () => {
    const findings = createMockFindings({
      // All Job Capture checks fail or n/a
      tapToCall: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      bookingForm: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      chatWidget: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      clearOffer: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    // Job Capture should be 0 (all available checks failed, call/form tests are n/a)
    expect(result.jobCapture).toBe(0)
    
    const jobCaptureDetails = result.details.jobCapture
    const naChecks = jobCaptureDetails.checks.filter(c => c.status === 'n/a')
    
    // n/a checks should never have points
    naChecks.forEach(check => {
      expect(check.points).toBe(0)
    })
  })
  
  it('should rescale total to 100 when some categories are unmeasured', () => {
    const findings = createMockFindings({
      // Website Quality all n/a
      mobilePerformance: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      coreWebVitals: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      sslValid: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      mobileFriendly: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      techBasics: { value: { cms: null, brokenLinks: null }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      
      // Marketing all n/a
      emailAuth: { value: { spf: false, dkim: false, dmarc: false }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      tracking: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      paidAds: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    expect(result.websiteQuality).toBeNull()
    
    // Total should still be 0-100, rescaled from measured categories
    expect(result.total).toBeGreaterThanOrEqual(0)
    expect(result.total).toBeLessThanOrEqual(100)
  })
  
  it('should handle Advanced Prop Tech case: GBP unclaimed', () => {
    const findings = createMockFindings({
      gbpExists: { value: 'unclaimed' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      gbpCategories: { value: { primary: null, secondary: [] }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      gbpHours: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      gbpPhotos: { value: 0, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      gbpPosts: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      gbpDetails: { value: { description: false, website: false, services: false }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    // Unclaimed GBP should get 1 point (out of 4 for the exists check)
    expect(result.googleBusinessProfile).toBeGreaterThan(0)
    expect(result.googleBusinessProfile).toBeLessThan(4)
  })
  
  it('should handle zero AI visibility', () => {
    const findings = createMockFindings({
      aiVisibility: { value: { mentions: [
        { source: 'google_ai_overview' as const, query: 'test1', mentioned: false },
        { source: 'google_ai_overview' as const, query: 'test2', mentioned: false },
        { source: 'openai' as const, query: 'test3', mentioned: false },
        { source: 'openai' as const, query: 'test4', mentioned: false },
      ], totalMentions: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    // Zero AI mentions = 0 points
    expect(result.aiVisibility).toBe(0)
  })
  
  it('should calculate competitor median correctly (APT real fixtures)', () => {
    // Real fixture data: APT 0 reviews, competitors [13, 1, 93] → median 13
    const findings = createMockFindings({
      reviewCount: { value: { count: 0, competitorMedian: 13 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    })
    
    const result = scoreUltimate(findings)
    
    // 0 < 13, so should fail the check (0 points)
    const countCheck = result.details.reviews.checks.find(c => c.name === 'Review count vs market')
    expect(countCheck?.points).toBe(0)
    expect(countCheck?.status).toBe('fail')
  })
  
  // ACCEPTANCE TESTS: PR #65 scoring fixes
  describe('Acceptance: Only measured checks count', () => {
    it('should exclude unmeasured checks from category scoring (partial category)', () => {
      const findings = createMockFindings({
        // Job Capture: 4 measured, 2 n/a
        tapToCall: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        bookingForm: { value: 'form_only' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        chatWidget: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        clearOffer: { value: 'one' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      })
      
      const result = scoreUltimate(findings)
      
      // Job Capture earned: 0+2+3+1 = 6 out of 14 measured (not 25 total)
      expect(result.jobCapture).toBe(6)
      expect(result.details.jobCapture.measuredMax).toBe(14)
      expect(result.details.jobCapture.max).toBe(25)
      
      // Check n/a status
      const naChecks = result.details.jobCapture.checks.filter(c => c.status === 'n/a')
      expect(naChecks.length).toBe(2)
      expect(naChecks.map(c => c.name)).toContain('After-hours call test')
      expect(naChecks.map(c => c.name)).toContain('Speed-to-lead form test')
    })
    
    it('should return null score for fully unmeasured category', () => {
      const findings = createMockFindings({
        mobilePerformance: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        coreWebVitals: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        sslValid: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        mobileFriendly: { value: null, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        techBasics: { value: { cms: null, brokenLinks: null }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      })
      
      const result = scoreUltimate(findings)
      
      expect(result.websiteQuality).toBeNull()
      expect(result.details.websiteQuality.measuredMax).toBe(0)
      
      // All checks must be n/a
      const allNa = result.details.websiteQuality.checks.every(c => c.status === 'n/a')
      expect(allNa).toBe(true)
    })
    
    it('should not award points when competitor median is 0', () => {
      const findings = createMockFindings({
        reviewVelocity: { value: { last90Days: 0, competitorMedian: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      })
      
      const result = scoreUltimate(findings)
      
      // When median is 0, check is n/a (no valid comparison)
      const velocityCheck = result.details.reviews.checks.find(c => c.name === 'New reviews (90 days)')
      expect(velocityCheck?.status).toBe('n/a')
      expect(velocityCheck?.points).toBe(0)
    })
    
    it('should rescale only at total level, not per category', () => {
      const findings = createMockFindings({
        // AI: 0/18 measured
        aiVisibility: { value: { mentions: [
          { source: 'google_ai_overview' as const, query: 'test1', mentioned: false },
          { source: 'google_ai_overview' as const, query: 'test2', mentioned: false },
        ], totalMentions: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        
        // Job Capture: 6/14 measured (11 pts n/a)
        tapToCall: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        bookingForm: { value: 'form_only' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        chatWidget: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
        clearOffer: { value: 'one' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
      })
      
      const result = scoreUltimate(findings)
      
      // Category scores are NOT rescaled
      expect(result.aiVisibility).toBe(0)
      expect(result.jobCapture).toBe(6)
      
      // Total score IS rescaled across ALL measured checks (not just AI + Job Capture)
      // The mock has all other categories fully measured and passing well
      // So total will be higher than 19, but the principle holds: raw scores at category level, rescaled at total
      expect(result.total).toBeGreaterThan(0)
      expect(result.total).toBeLessThan(100)
    })
  })
})
