/**
 * Ultimate Scorecard Pipeline
 * Orchestrates fetching, parsing, and scoring
 */

import type {
  UltimateScorecardInput,
  UltimateScorecardResult,
  ScorecardFindings,
  ScorecardScores,
  Finding,
} from './types'
import { scoreUltimate } from './scoring'
import { parseMapsResponse, findBusinessInMaps, extractTop3Competitors } from './parsers/dataforseo-maps'
import { checkEmailAuth } from './fetchers/dns'

/**
 * Run the Ultimate Scorecard pipeline from fixtures (Phase 1 dev/test mode)
 */
export async function runFromFixtures(
  input: UltimateScorecardInput,
  fixtures: {
    mapsSearch: any // DataForSEO Maps response
  }
): Promise<UltimateScorecardResult> {
  const now = new Date().toISOString()
  
  // Parse Maps data
  const mapsResults = parseMapsResponse(fixtures.mapsSearch)
  const businessInMaps = findBusinessInMaps(mapsResults, input.businessName)
  const top3Competitors = extractTop3Competitors(mapsResults, input.businessName)
  
  // Mock findings with placeholder data (will be enriched in follow-up)
  const findings: ScorecardFindings = {
    // A. Job Capture
    tapToCall: mockFinding(false, 'fixture:crawl', now),
    bookingForm: mockFinding('none' as const, 'fixture:crawl', now),
    chatWidget: mockFinding(false, 'fixture:crawl', now),
    clearOffer: mockFinding('none' as const, 'fixture:crawl', now),
    
    // B. Website Quality
    mobilePerformance: mockFinding(null, 'fixture:psi', now),
    coreWebVitals: mockFinding(null, 'fixture:psi', now),
    sslValid: mockFinding(null, 'fixture:crawl', now),
    mobileFriendly: mockFinding(null, 'fixture:psi', now),
    techBasics: mockFinding({ cms: null, brokenLinks: 0 }, 'fixture:crawl', now),
    
    // C. GBP
    gbpExists: mockFinding(businessInMaps ? 'claimed' as const : 'none' as const, 'fixture:maps', now),
    gbpCategories: mockFinding(
      businessInMaps 
        ? { primary: businessInMaps.item.categories[0] ?? null, secondary: businessInMaps.item.categories.slice(1) }
        : { primary: null, secondary: [] },
      'fixture:maps',
      now
    ),
    gbpHours: mockFinding(businessInMaps?.item.hours !== null, 'fixture:maps', now),
    gbpPhotos: mockFinding(businessInMaps?.item.photos ?? 0, 'fixture:maps', now),
    gbpPosts: mockFinding('none' as const, 'fixture:gbp', now),
    gbpDetails: mockFinding({ description: false, website: false, services: false }, 'fixture:gbp', now),
    
    // D. Reviews
    reviewCount: mockFinding(
      {
        count: businessInMaps?.item.reviewCount ?? 0,
        competitorMedian: calculateMedian(top3Competitors.map(c => c.reviewCount ?? 0)),
      },
      'fixture:maps',
      now
    ),
    starRating: mockFinding(businessInMaps?.item.rating ?? 0, 'fixture:maps', now),
    reviewVelocity: mockFinding(
      { last90Days: 0, competitorMedian: 0 },
      'fixture:reviews',
      now
    ),
    ownerResponseRate: mockFinding(0, 'fixture:reviews', now),
    
    // E. Local Visibility
    mapPackRank: mockFinding(
      {
        keywords: [{
          keyword: 'access control installation',
          rank: businessInMaps?.rank ?? null,
        }],
        avgRank: businessInMaps?.rank ?? null,
      },
      'fixture:maps',
      now
    ),
    organicRank: mockFinding(
      { keywords: [], hasTop10: false, hasTop20: false },
      'fixture:serp',
      now
    ),
    napConsistency: mockFinding(
      {
        sources: [],
        mismatches: 0,
      },
      'fixture:citations',
      now
    ),
    servicePages: mockFinding(0, 'fixture:crawl', now),
    
    // F. Online Footprint
    citations: mockFinding(
      { found: [], total: 0 },
      'fixture:citations',
      now
    ),
    socialAccounts: mockFinding(
      { accounts: [], activeCount: 0 },
      'fixture:crawl',
      now
    ),
    schemaMarkup: mockFinding(false, 'fixture:crawl', now),
    domainAuthority: mockFinding(
      { domains: 0, competitorMedian: 0 },
      'fixture:backlinks',
      now
    ),
    aiVisibility: mockFinding(
      { mentions: [], totalMentions: 0 },
      'fixture:ai',
      now
    ),
    
    // G. Marketing
    emailAuth: mockFinding(
      { spf: false, dkim: false, dmarc: false, raw: { spf: [], dmarc: [] } },
      'fixture:dns',
      now
    ),
    tracking: mockFinding([], 'fixture:crawl', now),
    paidAds: mockFinding(false, 'fixture:serp', now),
    
    competitors: top3Competitors.map((c, i) => ({
      rank: i + 1,
      placeId: c.placeId!,
      name: c.name!,
      rating: c.rating ?? 0,
      reviewCount: c.reviewCount ?? 0,
      reviewVelocity90d: 0, // Will be enriched
      ownerResponseRate: 0, // Will be enriched
      photos: c.photos ?? 0,
      hasBooking: false, // Will be enriched
      hasChat: false, // Will be enriched
      psiScore: null, // Will be enriched
    })),
  }
  
  // If website is provided, fetch DNS email auth (free, no fixture needed)
  if (input.website) {
    try {
      const emailAuth = await checkEmailAuth(input.website)
      findings.emailAuth = {
        value: emailAuth,
        source: 'dns-over-https',
        fetchedAt: now,
        confidence: 'high',
      }
    } catch (error) {
      console.error('Email auth check failed:', error)
    }
  }
  
  const scores = scoreUltimate(findings)
  
  return {
    findings,
    scores,
    primaryLeak: determinePrimaryLeak(findings, scores),
    competitors: findings.competitors,
    rubricVersion: 'v2-phase1',
  }
}

/**
 * Determine the primary revenue leak from findings
 */
function determinePrimaryLeak(findings: ScorecardFindings, scores: ScorecardScores): string {
  // AI visibility is the #1 headline per Jason
  if (findings.aiVisibility.value.totalMentions === 0) {
    return 'Not showing up when people ask ChatGPT or Google AI for shops like yours'
  }
  
  // No GBP
  if (findings.gbpExists.value === 'none') {
    return 'Missing Google Business Profile means you are invisible in local Map searches'
  }
  
  // Poor map ranking
  if (findings.mapPackRank.value.avgRank === null || findings.mapPackRank.value.avgRank > 10) {
    return 'Not ranking in the local Map pack for your core services'
  }
  
  // Weak reviews
  if (findings.reviewCount.value.count < findings.reviewCount.value.competitorMedian * 0.5) {
    return 'Competitors have way more reviews, making them look safer to call'
  }
  
  // No tap-to-call
  if (!findings.tapToCall.value) {
    return 'No tap-to-call button means mobile visitors have to work to contact you'
  }
  
  // Slow website
  if (findings.mobilePerformance.value !== null && findings.mobilePerformance.value < 50) {
    return 'Very slow mobile site is losing impatient local searchers'
  }
  
  // Email deliverability
  if (!findings.emailAuth.value.spf || !findings.emailAuth.value.dmarc) {
    return 'Your emails are probably going to spam (missing email authentication)'
  }
  
  return 'Digital presence has room to grow into a stronger local lead engine'
}

function mockFinding<T>(value: T, source: string, fetchedAt: string): Finding<T> {
  return {
    value,
    source,
    fetchedAt,
    confidence: 'high',
  }
}

function calculateMedian(numbers: number[]): number {
  if (numbers.length === 0) return 0
  const sorted = [...numbers].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid]
}
