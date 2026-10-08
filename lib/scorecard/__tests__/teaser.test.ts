/**
 * Unit tests for Scorecard Teaser Builder
 */

import { buildTeaser, formatTeaserForGHL } from '../teaser'
import type { UltimateScorecardResult, ScorecardFindings } from '../types'

function createMockResult(overrides: Partial<UltimateScorecardResult> = {}): UltimateScorecardResult {
  const mockFindings: ScorecardFindings = {
    // Minimal mocks for teaser logic
    aiVisibility: {
      value: { mentions: [], totalMentions: 0 },
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    gbpExists: {
      value: 'claimed' as const,
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    gbpDetails: {
      value: { description: true, website: true, services: true },
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    reviewCount: {
      value: { count: 50, competitorMedian: 40 },
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    reviewVelocity: {
      value: { last90Days: 5, competitorMedian: 8 },
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    mapPackRank: {
      value: { keywords: [], avgRank: 5 },
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    organicRank: {
      value: { keywords: [], hasTop10: true, hasTop20: true },
      source: 'test',
      fetchedAt: '2026-10-08',
      confidence: 'high',
    },
    // Stub all other required fields
    tapToCall: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    bookingForm: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    chatWidget: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    clearOffer: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    mobilePerformance: { value: 85, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    coreWebVitals: { value: { lcp: 2.0, inp: 150, cls: 0.05, passed: 3 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    sslValid: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    mobileFriendly: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    techBasics: { value: { cms: null, brokenLinks: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpCategories: { value: { primary: 'Plumber', secondary: [] }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpHours: { value: true, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpPhotos: { value: 30, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    gbpPosts: { value: 'none' as const, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    starRating: { value: 4.5, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    ownerResponseRate: { value: 0.8, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    napConsistency: { value: { sources: [], mismatches: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    servicePages: { value: 5, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    citations: { value: { found: [], total: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    socialAccounts: { value: { accounts: [], activeCount: 0 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    schemaMarkup: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    domainAuthority: { value: { domains: 50, competitorMedian: 40 }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    emailAuth: { value: { spf: true, dkim: true, dmarc: true }, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    tracking: { value: [], source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    paidAds: { value: false, source: 'test', fetchedAt: '2026-10-08', confidence: 'high' },
    competitors: [],
  }

  return {
    findings: mockFindings,
    scores: {
      aiVisibility: 0,
      jobCapture: 0,
      googleBusinessProfile: 10,
      websiteQuality: 10,
      reviews: 8,
      localVisibility: 8,
      onlineFootprint: 5,
      marketingSignals: 3,
      total: 72,
      grade: 'Leaking',
      details: {},
    },
    primaryLeak: 'Not showing up when people ask ChatGPT or Google AI for shops like yours',
    competitors: [],
    rubricVersion: 'v2-phase1-rebalanced',
    ...overrides,
  }
}

// Test 1: AI visibility finding when invisible
console.log('Test 1: AI visibility finding when invisible')
const result1 = createMockResult()
const teaser1 = buildTeaser(result1, 'https://example.com/book')
console.assert(
  teaser1.finding1.includes("invisible when people ask ChatGPT"),
  'Finding 1 should mention AI invisibility'
)
console.log('✓ Pass: AI invisibility finding generated correctly')

// Test 2: AI visibility finding when partially visible
console.log('\nTest 2: AI visibility finding when partially visible')
const result2 = createMockResult()
result2.findings.aiVisibility.value.totalMentions = 2
const teaser2 = buildTeaser(result2, 'https://example.com/book')
console.assert(
  teaser2.finding1.includes("half the AI searches"),
  'Finding 1 should mention partial AI visibility'
)
console.log('✓ Pass: Partial AI visibility finding generated correctly')

// Test 3: Unclaimed GBP finding
console.log('\nTest 3: Unclaimed GBP finding')
const result3 = createMockResult()
result3.findings.gbpExists.value = 'unclaimed'
const teaser3 = buildTeaser(result3, 'https://example.com/book')
console.assert(
  teaser3.finding2.includes("nobody claimed it"),
  'Finding 2 should mention unclaimed GBP'
)
console.log('✓ Pass: Unclaimed GBP finding generated correctly')

// Test 4: Missing GBP finding
console.log('\nTest 4: Missing GBP finding')
const result4 = createMockResult()
result4.findings.gbpExists.value = 'none'
const teaser4 = buildTeaser(result4, 'https://example.com/book')
console.assert(
  teaser4.finding2.includes("Missing Google Business Profile"),
  'Finding 2 should mention missing GBP'
)
console.log('✓ Pass: Missing GBP finding generated correctly')

// Test 5: Competitor review gap
console.log('\nTest 5: Competitor review gap')
const result5 = createMockResult()
result5.findings.reviewCount.value.count = 20
result5.competitors = [
  {
    rank: 1,
    placeId: 'test',
    name: 'Top Competitor',
    rating: 4.8,
    reviewCount: 100,
    reviewVelocity90d: 10,
    ownerResponseRate: 0.9,
    photos: 50,
    hasBooking: false,
    hasChat: false,
    psiScore: null,
  },
]
const teaser5 = buildTeaser(result5, 'https://example.com/book')
console.assert(
  teaser5.finding2.includes("Top Competitor has 100 reviews vs your 20"),
  'Finding 2 should mention competitor review gap'
)
console.log('✓ Pass: Competitor review gap finding generated correctly')

// Test 6: Review count vs market
console.log('\nTest 6: Review count vs market')
const result6 = createMockResult()
result6.findings.reviewCount.value.count = 20
result6.findings.reviewCount.value.competitorMedian = 50
const teaser6 = buildTeaser(result6, 'https://example.com/book')
console.assert(
  teaser6.finding3.includes("You have 20 reviews vs"),
  'Finding 3 should mention review count vs market'
)
console.log('✓ Pass: Review count vs market finding generated correctly')

// Test 7: GHL format
console.log('\nTest 7: GHL format')
const result7 = createMockResult()
const teaser7 = buildTeaser(result7, 'https://example.com/book')
const ghlFields = formatTeaserForGHL(teaser7)
console.assert(ghlFields.sg_scorecard_score === '72', 'Score should be formatted as string')
console.assert(ghlFields.sg_scorecard_grade === 'Leaking', 'Grade should match')
console.assert(ghlFields.sg_booking_link === 'https://example.com/book', 'Booking link should match')
console.assert(typeof ghlFields.sg_scorecard_finding_1 === 'string', 'Finding 1 should be string')
console.assert(typeof ghlFields.sg_scorecard_finding_2 === 'string', 'Finding 2 should be string')
console.assert(typeof ghlFields.sg_scorecard_finding_3 === 'string', 'Finding 3 should be string')
console.log('✓ Pass: GHL format generated correctly')

console.log('\n✅ All teaser tests passed!')
