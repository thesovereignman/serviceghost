/**
 * Live Ultimate Scorecard Pipeline — DataForSEO API Integration
 * 
 * Runs the v2 pipeline with live API calls, cost tracking, and partial results.
 */

import type {
  UltimateScorecardResult,
  ScorecardFindings,
  Finding,
} from './types'
import { scoreUltimate } from './scoring'
import { 
  fetchMapsSearch, 
  fetchBusinessData, 
  fetchReviews, 
  fetchOrganicSearch,
  type MapsSearchRequest 
} from './fetchers/dataforseo'
import { parseMapsResponse, findBusinessInMaps, extractTop3Competitors } from './parsers/dataforseo-maps'
import { parseGBPResponse } from './parsers/dataforseo-gbp'
import { parseReviewsResponse } from './parsers/dataforseo-reviews'
import { parseAIOverviewFromSERP } from './parsers/dataforseo-ai'
import { checkEmailAuth } from './fetchers/dns'
import { env } from '@/lib/env'

/**
 * DataForSEO API Costs (USD per request, from dataforseo.com/pricing)
 * Updated 2026-10-08
 */
const API_COSTS = {
  maps_search: 0.002,           // Google Maps local pack
  business_info: 0.001,         // GBP my_business_info
  reviews: 0.002,               // Google reviews (per 20 results)
  organic_serp: 0.002,          // Organic SERP (for AI Overview extraction)
  // Not used in Phase 1 (job capture / PSI left as null):
  // chatgpt_llm: 0.004,        // ChatGPT responses
  // llm_mentions: 0.003,       // LLM mentions search
  // backlinks: 0.005,          // Backlinks summary
}

interface PipelineInput {
  domain: string // e.g. 'advancedproptech.com'
  businessName?: string
  city?: string
  trade?: string
}

interface PipelineMetrics {
  totalCost: number
  apiCalls: Array<{
    endpoint: string
    cost: number
    success: boolean
    error?: string
  }>
}

interface PipelineResult {
  result: UltimateScorecardResult
  metrics: PipelineMetrics
}

/**
 * Run the live pipeline with cost tracking and retry logic
 */
export async function runLivePipeline(input: PipelineInput): Promise<PipelineResult> {
  const costCap = env.SCORECARD_COST_CAP_USD
  const metrics: PipelineMetrics = {
    totalCost: 0,
    apiCalls: [],
  }

  const now = new Date().toISOString()
  
  // Step 1: Discover business location and trade via Maps search
  const { city, trade, placeId, businessName } = await discoverBusinessMetadata(
    input,
    metrics,
    costCap
  )

  if (!city || !trade || !placeId) {
    throw new Error(
      `Could not infer city/trade for ${input.domain}. ` +
      `GBP lookup returned no results. Manual city/trade input required.`
    )
  }

  console.log(
    `[pipeline-live] Discovered: ${businessName} in ${city}, trade: ${trade}, placeId: ${placeId}`
  )

  // Step 2: Fetch GBP data
  const gbpData = await callWithRetry(
    async () => fetchBusinessData(placeId),
    'business_info',
    API_COSTS.business_info,
    metrics,
    costCap
  )
  const gbp = parseGBPResponse(gbpData)

  // Step 3: Fetch reviews
  const reviewsData = await callWithRetry(
    async () => fetchReviews(placeId, 20),
    'reviews',
    API_COSTS.reviews,
    metrics,
    costCap
  )
  const reviews = parseReviewsResponse(reviewsData)

  // Step 4: Run keyword searches for competitors and AI visibility
  // Build location name for Maps searches (e.g. "Atlanta,Georgia,United States")
  const locationName = buildLocationName(city)

  // Primary keyword: "{trade} {city}"
  const primaryKeyword = `${trade} ${city}`
  
  const mapsData = await callWithRetry(
    async () => fetchMapsSearch({ keyword: primaryKeyword, locationName }),
    'maps_search',
    API_COSTS.maps_search,
    metrics,
    costCap
  )
  const mapsResults = parseMapsResponse(mapsData)

  // Extract top 3 competitors
  const top3 = extractTop3Competitors(mapsResults, businessName)

  // Step 5: Fetch competitor reviews (up to 3, budget permitting)
  const competitorReviews = await fetchCompetitorReviews(
    top3.map(c => c.placeId).filter(Boolean) as string[],
    metrics,
    costCap
  )

  // Step 6: AI Visibility via SERP (one organic search)
  let aiVisibility: Finding<any> = mockFinding(
    { mentions: [], totalMentions: 0 },
    'skipped:cost_cap',
    now
  )

  if (canAfford(API_COSTS.organic_serp, metrics, costCap)) {
    const serpData = await callWithRetry(
      async () => fetchOrganicSearch({ keyword: primaryKeyword, locationName }),
      'organic_serp',
      API_COSTS.organic_serp,
      metrics,
      costCap
    )
    const aiOverview = parseAIOverviewFromSERP(serpData, input.domain)
    aiVisibility = {
      value: {
        mentions: [
          {
            source: 'google_ai_overview' as const,
            query: aiOverview.query,
            mentioned: aiOverview.mentioned,
          },
        ],
        totalMentions: aiOverview.mentioned ? 1 : 0,
      },
      source: 'dataforseo:organic_serp',
      fetchedAt: now,
      confidence: 'high',
    }
  }

  // Step 7: Email auth (free DNS check)
  const emailAuth = await checkEmailAuth(input.domain)

  // Step 8: Build findings
  const findings: ScorecardFindings = buildFindings({
    gbp,
    reviews,
    mapsResults,
    top3,
    competitorReviews,
    aiVisibility,
    emailAuth,
    businessName,
    domain: input.domain,
    now,
  })

  // Step 9: Score
  const scores = scoreUltimate(findings)

  // Step 10: Determine primary leak
  const primaryLeak = determinePrimaryLeak(findings, scores)

  const result: UltimateScorecardResult = {
    findings,
    scores,
    primaryLeak,
    competitors: findings.competitors,
    rubricVersion: 'v2-phase1-rebalanced',
  }

  console.log(
    `[pipeline-live] Complete for ${input.domain}. ` +
    `Cost: $${metrics.totalCost.toFixed(3)}, Score: ${scores.total}/100`
  )

  return { result, metrics }
}

/**
 * Discover business metadata (city, trade, placeId) via Maps search
 */
async function discoverBusinessMetadata(
  input: PipelineInput,
  metrics: PipelineMetrics,
  costCap: number
): Promise<{
  city: string | null
  trade: string | null
  placeId: string | null
  businessName: string | null
}> {
  // If city and trade are provided, try to find the business directly
  if (input.city && input.trade) {
    const locationName = buildLocationName(input.city)
    const keyword = input.businessName || input.domain

    const mapsData = await callWithRetry(
      async () => fetchMapsSearch({ keyword, locationName, depth: 10 }),
      'maps_search',
      API_COSTS.maps_search,
      metrics,
      costCap
    )
    const mapsResults = parseMapsResponse(mapsData)

    // Find business by domain
    const match = mapsResults.items.find(
      item => item.domain && item.domain.includes(input.domain.replace('www.', ''))
    )

    if (match) {
      return {
        city: input.city,
        trade: input.trade,
        placeId: match.placeId,
        businessName: match.name,
      }
    }
  }

  // Fall back: search Maps with domain as keyword, nationwide
  // Use a broad location (entire US) to maximize chances
  const broadSearch = await callWithRetry(
    async () => fetchMapsSearch({ 
      keyword: input.domain, 
      locationName: 'United States',
      depth: 10,
    }),
    'maps_search',
    API_COSTS.maps_search,
    metrics,
    costCap
  )
  const broadResults = parseMapsResponse(broadSearch)

  // Find exact domain match
  const match = broadResults.items.find(
    item => item.domain && item.domain.includes(input.domain.replace('www.', ''))
  )

  if (!match) {
    return {
      city: null,
      trade: null,
      placeId: null,
      businessName: null,
    }
  }

  // Extract city from address
  const city = extractCityFromAddress(match.address)
  // Extract trade from primary category
  const trade = match.categories[0] || null

  return {
    city,
    trade,
    placeId: match.placeId,
    businessName: match.name,
  }
}

/**
 * Fetch reviews for multiple competitors (budget permitting)
 */
async function fetchCompetitorReviews(
  placeIds: string[],
  metrics: PipelineMetrics,
  costCap: number
): Promise<Array<ReturnType<typeof parseReviewsResponse>>> {
  const results: Array<ReturnType<typeof parseReviewsResponse>> = []

  for (const placeId of placeIds.slice(0, 3)) {
    if (!canAfford(API_COSTS.reviews, metrics, costCap)) {
      break
    }

    try {
      const reviewsData = await callWithRetry(
        async () => fetchReviews(placeId, 20),
        'reviews',
        API_COSTS.reviews,
        metrics,
        costCap
      )
      results.push(parseReviewsResponse(reviewsData))
    } catch (err) {
      console.warn(`[pipeline-live] Competitor reviews failed for ${placeId}:`, err)
      // Continue with partial data
    }
  }

  return results
}

/**
 * Build complete findings object
 */
function buildFindings(data: {
  gbp: ReturnType<typeof parseGBPResponse>
  reviews: ReturnType<typeof parseReviewsResponse>
  mapsResults: ReturnType<typeof parseMapsResponse>
  top3: Partial<import('./types').CompetitorData>[]
  competitorReviews: Array<ReturnType<typeof parseReviewsResponse>>
  aiVisibility: Finding<any>
  emailAuth: Awaited<ReturnType<typeof checkEmailAuth>>
  businessName: string
  domain: string
  now: string
}): ScorecardFindings {
  const { gbp, reviews, mapsResults, top3, competitorReviews, aiVisibility, emailAuth, businessName, domain, now } = data

  // Calculate competitor median for reviews
  const competitorReviewCounts = competitorReviews.map(r => r.totalReviews)
  const competitorMedianReviews = calculateMedian(competitorReviewCounts)

  const competitorVelocities = competitorReviews.map(r => r.reviewsLast90Days)
  const competitorMedianVelocity = calculateMedian(competitorVelocities)

  return {
    // A. Job Capture (all null in Phase 1 — no crawl yet)
    tapToCall: mockFinding(null, 'not_measured:phase1', now),
    bookingForm: mockFinding(null, 'not_measured:phase1', now),
    chatWidget: mockFinding(null, 'not_measured:phase1', now),
    clearOffer: mockFinding(null, 'not_measured:phase1', now),

    // B. Website Quality (all null in Phase 1 — no PSI yet)
    mobilePerformance: mockFinding(null, 'not_measured:phase1', now),
    coreWebVitals: mockFinding(null, 'not_measured:phase1', now),
    sslValid: mockFinding(null, 'not_measured:phase1', now),
    mobileFriendly: mockFinding(null, 'not_measured:phase1', now),
    techBasics: mockFinding(null, 'not_measured:phase1', now),

    // C. GBP
    gbpExists: {
      value: gbp.exists ? (gbp.isClaimed ? 'claimed' as const : 'unclaimed' as const) : 'none' as const,
      source: 'dataforseo:my_business_info',
      fetchedAt: now,
      evidenceUrl: gbp.cid ? `https://www.google.com/maps?cid=${gbp.cid}` : undefined,
      confidence: 'high',
    },
    gbpCategories: {
      value: {
        primary: gbp.categories[0] ?? null,
        secondary: gbp.categories.slice(1),
      },
      source: 'dataforseo:my_business_info',
      fetchedAt: now,
      confidence: 'high',
    },
    gbpHours: {
      value: gbp.hasHours,
      source: 'dataforseo:my_business_info',
      fetchedAt: now,
      confidence: 'high',
    },
    gbpPhotos: {
      value: gbp.photos,
      source: 'dataforseo:my_business_info',
      fetchedAt: now,
      confidence: 'high',
    },
    gbpPosts: mockFinding('none' as const, 'dataforseo:my_business_info', now),
    gbpDetails: {
      value: {
        description: gbp.description !== null,
        website: gbp.website !== null,
        services: false, // Not in the data
      },
      source: 'dataforseo:my_business_info',
      fetchedAt: now,
      confidence: 'high',
    },

    // D. Reviews
    reviewCount: {
      value: {
        count: reviews.totalReviews,
        competitorMedian: competitorMedianReviews,
      },
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    starRating: {
      value: reviews.rating ?? 0,
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    reviewVelocity: {
      value: {
        last90Days: reviews.reviewsLast90Days,
        competitorMedian: competitorMedianVelocity,
      },
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    ownerResponseRate: {
      value: reviews.ownerReplyRate,
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },

    // E. Local Visibility
    mapPackRank: {
      value: {
        keywords: [{ keyword: 'primary', rank: findBusinessRank(mapsResults, businessName) }],
        avgRank: findBusinessRank(mapsResults, businessName),
      },
      source: 'dataforseo:maps',
      fetchedAt: now,
      confidence: 'high',
    },
    organicRank: mockFinding(
      { keywords: [], hasTop10: false, hasTop20: false },
      'not_measured:phase1',
      now
    ),
    napConsistency: mockFinding(
      { sources: [], mismatches: 0 },
      'not_measured:phase1',
      now
    ),
    servicePages: mockFinding(0, 'not_measured:phase1', now),

    // F. Online Footprint
    citations: mockFinding({ found: [], total: 0 }, 'not_measured:phase1', now),
    socialAccounts: mockFinding(
      { accounts: [], activeCount: 0 },
      'not_measured:phase1',
      now
    ),
    schemaMarkup: mockFinding(false, 'not_measured:phase1', now),
    domainAuthority: mockFinding(
      { domains: 0, competitorMedian: 0 },
      'not_measured:phase1',
      now
    ),

    // H. AI Visibility
    aiVisibility,

    // G. Marketing
    emailAuth: {
      value: emailAuth,
      source: 'dns-over-https',
      fetchedAt: now,
      confidence: 'high',
    },
    tracking: mockFinding([], 'not_measured:phase1', now),
    paidAds: mockFinding(false, 'not_measured:phase1', now),

    // Competitors
    competitors: top3.map((comp, index) => ({
      rank: index + 1,
      placeId: comp.placeId ?? '',
      name: comp.name ?? '',
      rating: competitorReviews[index]?.rating ?? 0,
      reviewCount: competitorReviews[index]?.totalReviews ?? 0,
      reviewVelocity90d: competitorReviews[index]?.reviewsLast90Days ?? 0,
      ownerResponseRate: competitorReviews[index]?.ownerReplyRate ?? 0,
      photos: comp.photos ?? 0,
      hasBooking: false,
      hasChat: false,
      psiScore: null,
    })),
  }
}

/**
 * Find business rank in Maps results by name
 */
function findBusinessRank(
  results: ReturnType<typeof parseMapsResponse>,
  businessName: string
): number | null {
  const found = findBusinessInMaps(results, businessName)
  return found?.rank ?? null
}

/**
 * Determine primary leak from findings
 */
function determinePrimaryLeak(
  findings: ScorecardFindings,
  scores: ReturnType<typeof scoreUltimate>
): string {
  // AI visibility is the #1 headline per Jason
  if (findings.aiVisibility.value.totalMentions === 0) {
    return 'Not showing up when people ask ChatGPT or Google AI for shops like yours'
  }

  // GBP exists but unclaimed
  if (findings.gbpExists.value === 'unclaimed') {
    return 'Your Google Business Profile exists but nobody has claimed it — that is the #1 quick fix'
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

  return 'Digital presence has room to grow into a stronger local lead engine'
}

/**
 * Call DataForSEO endpoint with retry logic and cost tracking
 */
async function callWithRetry<T>(
  fn: () => Promise<T>,
  endpoint: string,
  cost: number,
  metrics: PipelineMetrics,
  costCap: number,
  maxRetries = 2
): Promise<T> {
  if (!canAfford(cost, metrics, costCap)) {
    throw new Error(
      `Cost cap ($${costCap}) would be exceeded by ${endpoint} call ($${cost}). ` +
      `Current spend: $${metrics.totalCost.toFixed(3)}`
    )
  }

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await fn()
      
      // Success: record cost
      metrics.totalCost += cost
      metrics.apiCalls.push({
        endpoint,
        cost,
        success: true,
      })

      return result
    } catch (error) {
      lastError = error as Error
      const is429 = lastError.message.includes('429')
      const is5xx = /5\d\d/.test(lastError.message)

      if (!is429 && !is5xx) {
        // Non-retryable error
        metrics.apiCalls.push({
          endpoint,
          cost: 0,
          success: false,
          error: lastError.message,
        })
        throw lastError
      }

      if (attempt < maxRetries) {
        // Exponential backoff: 2^attempt seconds
        const delaySec = Math.pow(2, attempt)
        console.warn(
          `[pipeline-live] ${endpoint} failed (${lastError.message}), ` +
          `retrying in ${delaySec}s (attempt ${attempt + 1}/${maxRetries})`
        )
        await sleep(delaySec * 1000)
      }
    }
  }

  // All retries exhausted
  metrics.apiCalls.push({
    endpoint,
    cost: 0,
    success: false,
    error: lastError?.message ?? 'Unknown error',
  })
  throw new Error(
    `${endpoint} failed after ${maxRetries} retries: ${lastError?.message}`
  )
}

/**
 * Check if we can afford the next API call
 */
function canAfford(cost: number, metrics: PipelineMetrics, costCap: number): boolean {
  return metrics.totalCost + cost <= costCap
}

/**
 * Build location name for DataForSEO (e.g. "Atlanta,Georgia,United States")
 */
function buildLocationName(city: string): string {
  // For now, assume US cities
  // TODO: support international cities
  return `${city},United States`
}

/**
 * Extract city from address string
 */
function extractCityFromAddress(address: string | null): string | null {
  if (!address) return null

  // Address format: "123 Main St, Atlanta, GA 30303, USA"
  const parts = address.split(',').map(p => p.trim())
  
  // City is typically the second-to-last part (before state)
  if (parts.length >= 2) {
    return parts[parts.length - 3] || parts[parts.length - 2] || null
  }

  return null
}

/**
 * Calculate median of numbers
 */
function calculateMedian(numbers: number[]): number {
  if (numbers.length === 0) return 0
  const sorted = [...numbers].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid]
}

/**
 * Mock finding for unmeasured items
 */
function mockFinding<T>(value: T, source: string, fetchedAt: string): Finding<T> {
  return {
    value,
    source,
    fetchedAt,
    confidence: 'high',
  }
}

/**
 * Sleep utility
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
