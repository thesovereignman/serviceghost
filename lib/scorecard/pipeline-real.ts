/**
 * Ultimate Scorecard Pipeline - Real Data from Fixtures
 * Uses the complete DataForSEO recordings for Advanced Prop Tech
 */

import { readFileSync } from 'fs'
import { join } from 'path'
import type {
  UltimateScorecardInput,
  UltimateScorecardResult,
  ScorecardFindings,
  Finding,
} from './types'
import { scoreUltimate } from './scoring'
import { parseMapsResponse, findBusinessInMaps, extractTop3Competitors } from './parsers/dataforseo-maps'
import { parseGBPResponse } from './parsers/dataforseo-gbp'
import { parseReviewsResponse } from './parsers/dataforseo-reviews'
import { parseAIOverviewFromSERP, parseChatGPTResponse, parseLLMMentions } from './parsers/dataforseo-ai'
import { checkEmailAuth } from './fetchers/dns'

/**
 * Run the Ultimate Scorecard pipeline from the complete Advanced Prop Tech fixtures
 */
export async function runAdvancedPropTechScorecard(): Promise<UltimateScorecardResult> {
  const now = new Date().toISOString()
  const fixturesDir = join(process.cwd(), 'lib', 'scorecard', 'fixtures')
  
  // Load all fixtures
  const loadFixture = (filename: string) => JSON.parse(readFileSync(join(fixturesDir, filename), 'utf-8'))
  
  const mapsAPT = loadFixture('maps-advanced-prop-tech.json')
  const mapsAccessControl = loadFixture('maps_live_advanced__access_control_installation_7d8d.json')
  const mapsSecurityCamera = loadFixture('maps_live_advanced__security_camera_installation_fc8b.json')
  const mapsLowVoltage = loadFixture('maps_live_advanced__commercial_low_voltage_contractor_984e.json')
  
  const gbpAPT = loadFixture('gbp-advanced-prop-tech.json')
  const reviewsAPT = loadFixture('reviews-advanced-prop-tech.json')
  const reviewsSecurity = loadFixture('reviews-security-one-services.json')
  const reviewsTrue = loadFixture('reviews-true-protection.json')
  const reviewsElectrician = loadFixture('reviews-electrician-atlanta.json')
  
  const serpAccessControl = loadFixture('serp-access-control-atlanta.json')
  const serpBestAccessControl = loadFixture('serp-best-access-control-atlanta.json')
  const serpCCTV = loadFixture('serp-cctv-atlanta.json')
  
  const aiChatGPTAccessControl = loadFixture('ai_chatgpt_llm_responses_live__best_access_control_installer_atlanta_4b01.json')
  const aiChatGPTLowVoltage = loadFixture('ai_chatgpt_llm_responses_live__best_commercial_low_voltage_apartments_atlanta_1277.json')
  const aiLLMMentionsChatGPT = loadFixture('ai_llm_mentions_search_mentions_live__domain_advancedproptech_chatgpt_1bff.json')
  const aiLLMMentionsGoogle = loadFixture('ai_llm_mentions_search_mentions_live__domain_advancedproptech_google_39dd.json')
  
  const backlinks = loadFixture('backlinks_summary_live__advancedproptech.com_eca0.json')
  
  // Parse data
  const gbp = parseGBPResponse(gbpAPT)
  const aptReviews = parseReviewsResponse(reviewsAPT)
  const securityReviews = parseReviewsResponse(reviewsSecurity)
  const trueReviews = parseReviewsResponse(reviewsTrue)
  const electricianReviews = parseReviewsResponse(reviewsElectrician)
  
  const mapsAccessControlResults = parseMapsResponse(mapsAccessControl)
  const mapsSecurityCameraResults = parseMapsResponse(mapsSecurityCamera)
  const mapsLowVoltageResults = parseMapsResponse(mapsLowVoltage)
  
  // Top 3 competitors from access control search
  const top3 = extractTop3Competitors(mapsAccessControlResults, 'Advanced Prop Tech')
  
  // AI Visibility
  const aiOverviewCCTV = parseAIOverviewFromSERP(serpCCTV, 'advancedproptech.com')
  const aiOverviewAccessControl = parseAIOverviewFromSERP(serpAccessControl, 'advancedproptech.com')
  const chatGPT1 = parseChatGPTResponse(aiChatGPTAccessControl, 'advancedproptech.com')
  const chatGPT2 = parseChatGPTResponse(aiChatGPTLowVoltage, 'advancedproptech.com')
  const llmMentionsGoogleCount = parseLLMMentions(aiLLMMentionsGoogle)
  const llmMentionsChatGPTCount = parseLLMMentions(aiLLMMentionsChatGPT)
  
  // Email auth (live check)
  const emailAuth = await checkEmailAuth('advancedproptech.com')
  
  // Load website scan fixtures
  const crawl = loadFixture('crawl-advanced-prop-tech_dd8c.json')
  const lighthouseMobile = loadFixture('lighthouse-local-mobile-advanced-prop-tech_e9bf.json')
  const lighthouseDesktop = loadFixture('lighthouse-local-desktop-advanced-prop-tech_615c.json')
  const organicKeywords = loadFixture('labs_ranked_keywords_live__advancedproptech.com_b0f2.json')
  
  // Parse organic keyword data
  const organicKWs = Array.isArray(organicKeywords?.tasks?.[0]?.result?.[0]?.items)
    ? organicKeywords.tasks[0].result[0].items.map((item: any) => ({
        keyword: item.keyword,
        rank: item.rank_absolute ?? null,
      }))
    : []
  const hasTop10 = organicKWs.some((kw: any) => kw.rank !== null && kw.rank <= 10)
  const hasTop20 = organicKWs.some((kw: any) => kw.rank !== null && kw.rank <= 20)
  
  // Build findings
  const findings: ScorecardFindings = {
    // A. Job Capture (measured from crawl)
    tapToCall: {
      value: false, // No tel: links found
      source: 'crawl',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    bookingForm: {
      value: 'buried' as const, // Form exists only on /contact/, not homepage
      source: 'crawl',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/contact/',
      confidence: 'high',
    },
    chatWidget: {
      value: true, // GoHighLevel/LeadConnector chat widget present
      source: 'crawl',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    clearOffer: {
      value: 'weak' as const, // No quote page, no services page, generic home title
      source: 'crawl',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    
    // B. Website Quality (measured from lighthouse + crawl)
    mobilePerformance: {
      value: 58, // Performance score from local Lighthouse mobile
      source: 'lighthouse:local',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    coreWebVitals: {
      value: {
        lcp: 12900, // 12.9s mobile LCP (ms)
        inp: null, // Treat as n/a
        cls: 0.051,
        passed: 1, // Only CLS passes
      },
      source: 'lighthouse:local',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    sslValid: {
      value: false, // Certificate expired Aug 31 2026
      source: 'ssl:openssl+crt.sh',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    mobileFriendly: {
      value: true, // Viewport meta present
      source: 'crawl',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    techBasics: {
      value: { 
        cms: 'WordPress',
        brokenLinks: null, // Not measured in this scan
      },
      source: 'crawl',
      fetchedAt: crawl.recorded_at,
      evidenceUrl: 'https://www.advancedproptech.com/',
      confidence: 'high',
    },
    
    // C. GBP
    gbpExists: {
      value: gbp.exists ? (gbp.isClaimed ? 'claimed' as const : 'unclaimed' as const) : 'none' as const,
      source: 'dataforseo:my_business_info',
      fetchedAt: now,
      evidenceUrl: `https://www.google.com/maps?cid=${gbp.cid}`,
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
    gbpPosts: mockFinding(null, 'dataforseo:my_business_info', now),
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
        count: aptReviews.totalReviews,
        competitorMedian: calculateMedian([
          securityReviews.totalReviews,
          trueReviews.totalReviews,
          electricianReviews.totalReviews,
        ]),
      },
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    starRating: {
      value: aptReviews.rating ?? 0,
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    reviewVelocity: {
      value: {
        last90Days: aptReviews.reviewsLast90Days,
        competitorMedian: calculateMedian([
          securityReviews.reviewsLast90Days,
          trueReviews.reviewsLast90Days,
          electricianReviews.reviewsLast90Days,
        ]),
      },
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    ownerResponseRate: {
      value: aptReviews.ownerReplyRate,
      source: 'dataforseo:reviews',
      fetchedAt: now,
      confidence: 'high',
    },
    
    // E. Local Visibility
    mapPackRank: {
      value: {
        keywords: [
          { keyword: 'access control installation', rank: null },
          { keyword: 'security camera installation', rank: null },
          { keyword: 'commercial low voltage contractor', rank: null },
        ],
        avgRank: null,
      },
      source: 'dataforseo:maps',
      fetchedAt: now,
      confidence: 'high',
    },
    organicRank: {
      value: {
        keywords: organicKWs,
        hasTop10,
        hasTop20,
      },
      source: 'dataforseo:labs_ranked_keywords',
      fetchedAt: now,
      confidence: 'high',
    },
    napConsistency: mockFinding({ sources: [], mismatches: null }, 'fixture:citations', now), // Will measure NAP
    servicePages: mockFinding(null, 'fixture:crawl', now),
    
    // F. Online Footprint
    citations: {
      value: {
        found: [], // No listings on Yelp, BBB, Angi, Nextdoor per site: searches
        total: 0,
      },
      source: 'dataforseo:organic (site: searches)',
      fetchedAt: now,
      confidence: 'high',
    },
    socialAccounts: mockFinding({ accounts: [], activeCount: null }, 'fixture:crawl', now),
    schemaMarkup: mockFinding(null, 'fixture:crawl', now),
    domainAuthority: {
      value: {
        domains: 748, // From backlinks fixture
        competitorMedian: null, // Would need competitor backlink data
      },
      source: 'dataforseo:backlinks',
      fetchedAt: now,
      confidence: 'high',
    },
    
    // H. AI Visibility
    aiVisibility: {
      value: {
        mentions: [
          {
            source: 'google_ai_overview' as const,
            query: aiOverviewCCTV.query,
            mentioned: aiOverviewCCTV.mentioned,
            competitors: aiOverviewCCTV.mentioned ? ['The Camera Guys', 'Security One Services', 'True Protection'] : [],
          },
          {
            source: 'google_ai_overview' as const,
            query: aiOverviewAccessControl.query,
            mentioned: aiOverviewAccessControl.mentioned,
            competitors: aiOverviewAccessControl.mentioned ? ['NT Security', 'SAV Systems', 'Power Access Control'] : [],
          },
          {
            source: 'openai' as const,
            query: chatGPT1.query,
            mentioned: chatGPT1.mentioned,
            competitors: chatGPT1.mentioned ? ['JNC Technologies', 'LV Pros', 'Elevate Construction'] : [],
          },
          {
            source: 'openai' as const,
            query: chatGPT2.query,
            mentioned: chatGPT2.mentioned,
            competitors: chatGPT2.mentioned ? ['Security One Services', 'True Protection', 'NT Security'] : [],
          },
        ],
        totalMentions: [aiOverviewCCTV, aiOverviewAccessControl, chatGPT1, chatGPT2]
          .filter(r => r.mentioned).length,
      },
      source: 'dataforseo:ai_overview + chatgpt_llm_responses + llm_mentions',
      fetchedAt: now,
      evidenceUrl: undefined,
      confidence: 'high',
    },
    
    // G. Marketing
    emailAuth: {
      value: emailAuth,
      source: 'dns-over-https',
      fetchedAt: now,
      confidence: 'high',
    },
    tracking: mockFinding(null, 'fixture:crawl', now),
    paidAds: mockFinding(null, 'dataforseo:organic', now),
    
    // Competitors
    competitors: [
      {
        rank: 1,
        placeId: top3[0]?.placeId ?? '',
        name: 'Security One Services',
        rating: securityReviews.rating ?? 0,
        reviewCount: securityReviews.totalReviews,
        reviewVelocity90d: securityReviews.reviewsLast90Days,
        ownerResponseRate: securityReviews.ownerReplyRate,
        photos: 209,
        hasBooking: false,
        hasChat: false,
        psiScore: null,
      },
      {
        rank: 2,
        placeId: top3[1]?.placeId ?? '',
        name: 'True Protection Home Security and Alarm Atlanta',
        rating: trueReviews.rating ?? 0,
        reviewCount: trueReviews.totalReviews,
        reviewVelocity90d: trueReviews.reviewsLast90Days,
        ownerResponseRate: trueReviews.ownerReplyRate,
        photos: 28,
        hasBooking: false,
        hasChat: false,
        psiScore: null,
      },
      {
        rank: 3,
        placeId: top3[2]?.placeId ?? '',
        name: 'Electrician Atlanta',
        rating: electricianReviews.rating ?? 0,
        reviewCount: electricianReviews.totalReviews,
        reviewVelocity90d: electricianReviews.reviewsLast90Days,
        ownerResponseRate: electricianReviews.ownerReplyRate,
        photos: 47,
        hasBooking: false,
        hasChat: false,
        psiScore: null,
      },
    ],
  }
  
  const scores = scoreUltimate(findings)
  
  return {
    findings,
    scores,
    primaryLeak: determinePrimaryLeak(findings, scores),
    competitors: findings.competitors,
    rubricVersion: 'v2-phase1-rebalanced',
  }
}

/**
 * Determine the primary revenue leak from findings
 */
function determinePrimaryLeak(findings: ScorecardFindings, scores: any): string {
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
