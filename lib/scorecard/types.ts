/**
 * Ultimate Digital Presence Scorecard — Phase 1
 * Type definitions for the deterministic scoring engine.
 *
 * A null value means the check was not measured. Scoring turns it into
 * "n/a" (shown as "Not checked yet") and leaves its points out of the total.
 */

export interface UltimateScorecardInput {
  businessName: string
  website: string | null
  city: string
  trade: string
  placeId?: string | null
}

export interface ScorecardFindings {
  // A. Job Capture (25 pts)
  tapToCall: Finding<boolean | null> // 4 pts
  bookingForm: Finding<'form_and_booking' | 'form_only' | 'none' | null> // 4 pts
  chatWidget: Finding<boolean | null> // 3 pts
  clearOffer: Finding<'both' | 'one' | 'none' | null> // 3 pts: H1 names service + city, CTA in hero

  // B. Website Quality & Speed (13 pts)
  mobilePerformance: Finding<number | null> // 4 pts: mobile performance score 0-100
  coreWebVitals: Finding<WebVitalsResult | null> // 4 pts
  sslValid: Finding<boolean | null> // 2 pts
  mobileFriendly: Finding<boolean | null> // 2 pts
  techBasics: Finding<{ cms: string | null; brokenLinks: number | null }> // 1 pt

  // C. Google Business Profile (12 pts)
  gbpExists: Finding<'claimed' | 'unclaimed' | 'none'> // 4 pts
  gbpCategories: Finding<{ primary: string | null; secondary: string[] }> // 2 pts
  gbpHours: Finding<boolean> // 2 pts
  gbpPhotos: Finding<number> // 2 pts
  gbpPosts: Finding<'last_30' | 'last_90' | 'none' | null> // 1 pt
  gbpDetails: Finding<{ description: boolean; website: boolean; services: boolean | null }> // 1 pt

  // D. Reviews & Reputation (10 pts)
  reviewCount: Finding<ReviewCountResult> // 4 pts
  starRating: Finding<number | null> // 3 pts, null = no rating yet
  reviewVelocity: Finding<{ last90Days: number; competitorMedian: number | null }> // 2 pts
  ownerResponseRate: Finding<number | null> // 1 pt, null = no reviews to reply to

  // E. Local Search Visibility (11 pts)
  mapPackRank: Finding<MapPackResult> // 5 pts
  organicRank: Finding<OrganicRankResult> // 3 pts
  napConsistency: Finding<NAPResult> // 2 pts
  servicePages: Finding<number | null> // 1 pt

  // F. Online Footprint (7 pts)
  citations: Finding<CitationsResult> // 3 pts
  socialAccounts: Finding<SocialAccountsResult | null> // 2 pts
  schemaMarkup: Finding<boolean | null> // 1 pt
  domainAuthority: Finding<{ domains: number | null; competitorMedian: number | null }> // 1 pt

  // H. AI Visibility (18 pts)
  aiVisibility: Finding<AIVisibilityResult>

  // G. Marketing Signals (4 pts)
  emailAuth: Finding<EmailAuthResult | null> // 2 pts
  tracking: Finding<string[] | null> // 1 pt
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
  /** Plain-English "what we found", shown under the check on the scorecard */
  note?: string
}

export interface WebVitalsResult {
  lcp: number | null // ms
  inp: number | null // ms; lab runs cannot measure it
  cls: number | null
}

export interface ReviewCountResult {
  count: number
  competitorMedian: number | null
  competitorCounts?: number[]
}

export interface MapPackResult {
  keywords: Array<{
    keyword: string
    rank: number | null // null = not in the results checked
  }>
  avgRank: number | null
  checkedDepth: number // results checked per search
}

export interface OrganicRankResult {
  keywords: Array<{
    keyword: string
    rank: number | null // null = not in the results checked
  }>
  hasTop10: boolean
  hasTop20: boolean
  checkedDepth: number // shallowest result list returned across the searches
}

export interface NAPResult {
  sources: Array<{
    source: string
    name: string | null
    address: string | null
    phone: string | null
  }>
  mismatches: number | null // null = not yet measured
}

export interface CitationsResult {
  checked: string[] // directories we searched
  found: string[] // directories with a listing
  total: number
  notChecked?: string[] // directories in the rubric we have not searched yet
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
    /** false when Google showed no AI Overview for the search */
    aiOverviewShown?: boolean
    businessesNamed?: string[]
  }>
  totalMentions: number
}

export interface EmailAuthResult {
  spf: boolean // SPF record exists and authorizes the domain's mail servers
  dkim: boolean | null // null = not checked (needs the sender's selector)
  dmarc: boolean
  spfRecord?: string | null
  mxHosts?: string[]
  mailProvider?: string | null // detected from MX, e.g. "Microsoft 365"
}

export interface CompetitorData {
  rank: number // 1-3
  placeId: string | null
  name: string
  rating: number | null
  reviewCount: number
  reviewVelocity90d: number | null
  ownerResponseRate: number | null
  reviewsSampled: number // newest reviews fetched; velocity and reply rate are measured on these
  repliesFound: number
  newestReview: string | null
  photos: number
  hasBooking: boolean | null
  hasChat: boolean | null
  psiScore: number | null
}

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'n/a'

export interface ScoredCheck {
  id: string
  name: string
  detail: string
  points: number
  max: number
  status: CheckStatus
}

export interface CategoryScore {
  score: number | null // earned points; null = every check is n/a
  measuredMax: number // max points of the measured checks only
  max: number // category weight
  checks: ScoredCheck[]
}

export type CategoryKey =
  | 'aiVisibility'
  | 'jobCapture'
  | 'googleBusinessProfile'
  | 'websiteQuality'
  | 'reviews'
  | 'localVisibility'
  | 'onlineFootprint'
  | 'marketingSignals'

export interface ScorecardScores {
  // Category scores are raw earned points (never rescaled); null = category not measured
  aiVisibility: number | null // 0-18
  jobCapture: number | null // 0-25
  googleBusinessProfile: number | null // 0-12
  websiteQuality: number | null // 0-13
  reviews: number | null // 0-10
  localVisibility: number | null // 0-11
  onlineFootprint: number | null // 0-7
  marketingSignals: number | null // 0-4

  // total = round(earned / measuredMax × 100)
  earned: number
  measuredMax: number
  total: number // 0-100
  grade: 'Strong' | 'Leaking' | 'Bleeding' | 'Critical'

  details: Record<CategoryKey, CategoryScore>
}

export interface UltimateScorecardResult {
  input: UltimateScorecardInput
  findings: ScorecardFindings
  scores: ScorecardScores
  primaryLeak: string
  competitors: CompetitorData[]
  competitorKeyword: string // the Maps search the top 3 competitors come from
  rubricVersion: string
}
