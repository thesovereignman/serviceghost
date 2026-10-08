/**
 * Ultimate Digital Presence Scorecard — Phase 1
 * Type definitions for the deterministic scoring engine.
 */

export interface UltimateScorecardInput {
  businessName: string
  website: string | null
  city: string
  trade: string
  placeId?: string | null
}

export interface ScorecardFindings {
  // A. Job Capture (30 pts)
  tapToCall: Finding<boolean | null> // 5 pts: tel: link above fold on mobile
  bookingForm: Finding<'form_and_booking' | 'form_only' | 'buried' | 'none' | null> // 5 pts
  chatWidget: Finding<boolean | null> // 3 pts
  clearOffer: Finding<'both' | 'one' | 'weak' | 'none' | null> // 3 pts: H1 + CTA
  
  // B. Website Quality & Speed (15 pts)
  mobilePerformance: Finding<number | null> // 5 pts: PSI mobile score
  coreWebVitals: Finding<WebVitalsResult | null> // 4 pts
  sslValid: Finding<boolean | null> // 2 pts
  mobileFriendly: Finding<boolean | null> // 2 pts
  techBasics: Finding<{ cms: string | null; brokenLinks: number | null }> // 2 pts
  
  // C. Google Business Profile (15 pts)
  gbpExists: Finding<'claimed' | 'unclaimed' | 'none'> // 4 pts
  gbpCategories: Finding<{ primary: string | null; secondary: string[] }> // 2 pts
  gbpHours: Finding<boolean> // 2 pts
  gbpPhotos: Finding<number> // 2 pts
  gbpPosts: Finding<'last_30' | 'last_90' | 'none' | null> // 2 pts
  gbpDetails: Finding<{ description: boolean; website: boolean; services: boolean }> // 3 pts
  
  // D. Reviews & Reputation (12 pts)
  reviewCount: Finding<{ count: number; competitorMedian: number }> // 4 pts
  starRating: Finding<number> // 3 pts
  reviewVelocity: Finding<{ last90Days: number; competitorMedian: number }> // 3 pts
  ownerResponseRate: Finding<number> // 2 pts
  
  // E. Local Search Visibility (13 pts)
  mapPackRank: Finding<MapPackResult> // 5 pts
  organicRank: Finding<OrganicRankResult> // 3 pts
  napConsistency: Finding<NAPResult> // 3 pts
  servicePages: Finding<number | null> // 2 pts
  
  // F. Online Footprint (10 pts)
  citations: Finding<CitationsResult> // 3 pts
  socialAccounts: Finding<SocialAccountsResult | null> // 3 pts
  schemaMarkup: Finding<boolean | null> // 1 pt
  domainAuthority: Finding<{ domains: number; competitorMedian: number | null }> // 1 pt
  aiVisibility: Finding<AIVisibilityResult> // 2 pts
  
  // G. Marketing Signals (5 pts)
  emailAuth: Finding<EmailAuthResult> // 2 pts
  tracking: Finding<string[] | null> // 2 pts
  paidAds: Finding<boolean | null> // 1 pt
  
  // Competitor data
  competitors: CompetitorData[]
}

export interface Finding<T> {
  value: T
  source: string
  fetchedAt: string
  evidenceUrl?: string
  confidence: 'high' | 'medium' | 'low'
}

export interface WebVitalsResult {
  lcp: number // ms
  inp: number | null // ms, null if not measured
  cls: number
  passed: number // 0-3
}

export interface MapPackResult {
  keywords: Array<{
    keyword: string
    rank: number | null // 1-20 or null if not found
  }>
  avgRank: number | null
}

export interface OrganicRankResult {
  keywords: Array<{
    keyword: string
    rank: number | null // 1-100 or null
  }>
  hasTop10: boolean
  hasTop20: boolean
}

export interface NAPResult {
  sources: Array<{
    source: string
    name: string
    address: string
    phone: string
  }>
  mismatches: number | null // null = not yet measured
}

export interface CitationsResult {
  found: string[] // Yelp, BBB, Angi, Nextdoor, Facebook, Apple Maps, Bing Places
  total: number
}

export interface SocialAccountsResult {
  accounts: Array<{
    platform: string
    url: string
    lastPost: string | null
    followers?: number
  }>
  activeCount: number | null // posted ≤30 days, null = not measured
}

export interface AIVisibilityResult {
  mentions: Array<{
    source: 'perplexity' | 'openai' | 'google_ai_overview'
    query: string
    mentioned: boolean
    competitors?: string[] // AI-recommended businesses
  }>
  totalMentions: number
}

export interface EmailAuthResult {
  spf: boolean
  dkim: boolean
  dmarc: boolean
}

export interface CompetitorData {
  rank: number // 1-3
  placeId: string
  name: string
  rating: number
  reviewCount: number
  reviewVelocity90d: number
  ownerResponseRate: number
  photos: number
  hasBooking: boolean
  hasChat: boolean
  psiScore: number | null
}

export interface ScorecardScores {
  // Category scores (v2-phase1-rebalanced: AI Visibility is now 18 pts)
  // null = category not yet measured (all checks n/a)
  aiVisibility: number | null // 0-18 (#1 headline check)
  jobCapture: number | null // 0-25 (no call/form test)
  googleBusinessProfile: number | null // 0-12
  websiteQuality: number | null // 0-13
  reviews: number | null // 0-10
  localVisibility: number | null // 0-11
  onlineFootprint: number | null // 0-7 (AI moved to own category)
  marketingSignals: number | null // 0-4
  
  // Total (rescaled to 100 from measured categories only)
  total: number // 0-100
  grade: 'Strong' | 'Leaking' | 'Bleeding' | 'Critical'
  
  // Category details
  details: {
    [key: string]: {
      score: number | null
      measuredMax: number // Sum of max points for measured checks only
      max: number // Sum of max points for all checks
      checks: Array<{
        name: string
        points: number
        max: number
        status: 'pass' | 'warn' | 'fail' | 'n/a'
      }>
    }
  }
}

export interface UltimateScorecardResult {
  findings: ScorecardFindings
  scores: ScorecardScores
  primaryLeak: string
  competitors: CompetitorData[]
  rubricVersion: string
}
