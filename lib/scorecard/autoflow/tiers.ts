/**
 * Scorecard SEO-data tiers. Only used when SCORECARD_SEO_DATA_ENABLED=true.
 * Exact call lists from the OpenSEO Phase 2a plan.
 */

export type ScorecardTier = 'lean' | 'standard' | 'full'

/** What kicked off this scorecard. Maps 1:1 onto a tier. */
export type ScorecardTrigger = 'scraped' | 'inbound' | 'booked_call' | 'paid_report'

export interface SeoTierPlan {
  name: ScorecardTier
  /** Prefer DataForSEO standard/priority queues over Live. */
  preferQueued: boolean
  gbpInfo: boolean
  mapsTop20: number
  organicAio: number
  chatgptBuyer: number
  chatgptBrand: boolean
  gemini: number
  perplexity: number
  reviewsOwn: boolean
  reviewsCompetitors: number
  siteDirectories: boolean
  rankedKeywordsLimit: number
  rankedKeywordsOnlyIfOrganicEmpty: boolean
  gridKeywords: number
  gbpUpdates: boolean
  backlinksOwn: boolean
  domainRankOwn: boolean
  competitorBacklinks: number
  competitorDomainRank: number
  referringDomainsLimit: number
  keywordOverviewCount: number
  lighthousePages: number
  lighthouseDevices: 1 | 2
}

/** PR 79 / flag-off path. Live SERP and LLM. Reviews already use the queue. */
export const LEGACY_PLAN: SeoTierPlan = {
  name: 'standard',
  preferQueued: false,
  gbpInfo: true,
  mapsTop20: 3,
  organicAio: 3,
  chatgptBuyer: 4,
  chatgptBrand: true,
  gemini: 5,
  perplexity: 0,
  reviewsOwn: true,
  reviewsCompetitors: 0,
  siteDirectories: true,
  rankedKeywordsLimit: 10,
  rankedKeywordsOnlyIfOrganicEmpty: true,
  gridKeywords: 1,
  gbpUpdates: false,
  backlinksOwn: false,
  domainRankOwn: false,
  competitorBacklinks: 0,
  competitorDomainRank: 0,
  referringDomainsLimit: 0,
  keywordOverviewCount: 0,
  lighthousePages: 1,
  lighthouseDevices: 1,
}

/** Scraped Gold/Silver triage, Hub "Today" ranking. */
export const LEAN_PLAN: SeoTierPlan = {
  name: 'lean',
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
  rankedKeywordsLimit: 0,
  rankedKeywordsOnlyIfOrganicEmpty: true,
  gridKeywords: 0,
  gbpUpdates: false,
  backlinksOwn: true,
  domainRankOwn: true,
  competitorBacklinks: 0,
  competitorDomainRank: 0,
  referringDomainsLimit: 0,
  keywordOverviewCount: 0,
  lighthousePages: 1,
  lighthouseDevices: 1,
}

/** Inbound assessments = full Scorecard 3.0 + gap fills. */
export const STANDARD_PLAN: SeoTierPlan = {
  name: 'standard',
  preferQueued: true,
  gbpInfo: true,
  mapsTop20: 3,
  organicAio: 3,
  chatgptBuyer: 4,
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
  backlinksOwn: true,
  domainRankOwn: true,
  competitorBacklinks: 0,
  competitorDomainRank: 0,
  referringDomainsLimit: 0,
  keywordOverviewCount: 0,
  lighthousePages: 1,
  lighthouseDevices: 1,
}

/** Booked Launch Call prep, $97 Scorecard report, Ghost Care baseline. */
export const FULL_PLAN: SeoTierPlan = {
  ...STANDARD_PLAN,
  name: 'full',
  gridKeywords: 3,
  competitorBacklinks: 3,
  competitorDomainRank: 3,
  referringDomainsLimit: 100,
  keywordOverviewCount: 6,
  lighthousePages: 5,
  lighthouseDevices: 2,
}

const PLANS: Record<ScorecardTier, SeoTierPlan> = {
  lean: LEAN_PLAN,
  standard: STANDARD_PLAN,
  full: FULL_PLAN,
}

export function tierForTrigger(trigger: ScorecardTrigger): ScorecardTier {
  if (trigger === 'scraped') return 'lean'
  if (trigger === 'inbound') return 'standard'
  return 'full'
}

export function parseScorecardTier(raw: string | undefined | null): ScorecardTier | null {
  if (raw === 'lean' || raw === 'standard' || raw === 'full') return raw
  return null
}

export function planForTier(tier: ScorecardTier): SeoTierPlan {
  return PLANS[tier]
}

export const UNSCORED_NOTE = 'New check, not scored yet'

export const UNSCORED_CHECK_IDS = [
  'gbp_posts',
  'competitor_reviews',
  'competitor_backlinks',
  'ranked_keywords_traffic',
  'broken_links',
] as const

export type UnscoredCheckId = (typeof UNSCORED_CHECK_IDS)[number]
