/** Real booking + contact defaults from the Scorecard 3.0 skill. Never placeholders. */

export const SCORECARD_V3_VERSION = '3.0'

export const BOOK_URL = 'https://serviceghost.ai/book'

export const BOOKING_IFRAME_SRC =
  'https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi?embed=true'

export const CONTACT_PHONE_DISPLAY = '(774) 446-7821'
export const CONTACT_PHONE_E164 = '+17744467821'

export const PREPARED_BY = 'Prepared by Jason Ultraman · Service Ghost'
export const CTA_LABEL = 'Walk through this with Jason · 15 min'
export const CTA_BUTTON = 'Book 15 min'

export const PROCEED_ACCESS_ID = '6d7c0a3a-4202-4d6a-a193-a5cf84c51027'
export const POWER_ACCESS_CONTROL_ID = 'df94e858-fc38-430e-889b-13277e222de6'

/** Local/next-start fixture id. Only served when SCORECARD_AUTOFLOW_FIXTURE=true. */
export const AUTOFLOW_FIXTURE_ID = 'e2e00000-0000-4000-a000-000000000003'

export const DEFAULT_COST_CAP_USD = 1.0

export const DFS_SERP_LIVE_PER_PAGE = 0.002
export const DFS_SITE_OPERATOR_MULTIPLIER = 5
export const DFS_AI_OVERVIEW_ADDON_PAGES = 1
export const DFS_LABS_RANKED_KEYWORDS_BASE = 0.012
export const DFS_LABS_RANKED_KEYWORDS_PER_ITEM = 0.00012
export const DFS_REVIEWS_PER_10 = 0.00075

/** Published DataForSEO list prices used when the response has no `cost` field. */
export const DFS_COST_USD: Record<string, number> = {
  'serp/google/maps/live/advanced': 0.002,
  'serp/google/organic/live/advanced': 0.002,
  'business_data/google/my_business_info/live': 0.0054,
  'business_data/google/reviews/live': 0.00375,
  'business_data/google/reviews/task_post': 0.00375,
  'ai_optimization/chat_gpt/llm_scraper/live/advanced': 0.004,
  'ai_optimization/gemini/llm_scraper/live/advanced': 0.004,
  'ai_optimization/perplexity/llm_responses/live': 0.006,
  'dataforseo_labs/google/ranked_keywords/live': 0.0132,
  'backlinks/summary/live': 0.024,
  'on_page/lighthouse/live/json': 0.005,
}

export function estimateDfsCost(endpoint: string, tasks: unknown[] = [{}]): number {
  const list = tasks.length ? tasks : [{}]
  return list.reduce((sum: number, task) => sum + estimateOne(endpoint, task), 0)
}

function estimateOne(endpoint: string, task: unknown): number {
  const t = task && typeof task === 'object' ? (task as Record<string, unknown>) : {}
  if (endpoint === 'serp/google/organic/live/advanced') {
    const depth = typeof t.depth === 'number' ? t.depth : 10
    const pages = Math.max(1, Math.ceil(depth / 10))
    const aio = t.load_async_ai_overview ? DFS_AI_OVERVIEW_ADDON_PAGES : 0
    let cost = DFS_SERP_LIVE_PER_PAGE * (pages + aio)
    const keyword = String(t.keyword ?? '')
    if (/^\s*site:/i.test(keyword)) cost *= DFS_SITE_OPERATOR_MULTIPLIER
    return cost
  }
  if (endpoint === 'dataforseo_labs/google/ranked_keywords/live') {
    const limit = typeof t.limit === 'number' ? t.limit : 0
    return DFS_LABS_RANKED_KEYWORDS_BASE + DFS_LABS_RANKED_KEYWORDS_PER_ITEM * limit
  }
  if (endpoint.includes('google/reviews')) {
    const depth = typeof t.depth === 'number' ? t.depth : 10
    return DFS_REVIEWS_PER_10 * Math.max(1, Math.ceil(depth / 10))
  }
  return DFS_COST_USD[endpoint] ?? 0.01
}

export const DIRECTORY_ROWS: Array<{
  key: string
  name: string
  major: boolean
  domain?: string
  check: 'dfs-organic' | 'gbp' | 'skip-treg' | 'feed'
}> = [
  { key: 'google', name: 'Google', major: true, check: 'gbp' },
  { key: 'yelp', name: 'Yelp', major: true, domain: 'yelp.com', check: 'dfs-organic' },
  { key: 'angi', name: 'Angi', major: true, domain: 'angi.com', check: 'dfs-organic' },
  { key: 'nextdoor', name: 'Nextdoor', major: true, domain: 'nextdoor.com', check: 'dfs-organic' },
  { key: 'bing maps', name: 'Bing Maps', major: true, check: 'skip-treg' },
  { key: 'facebook', name: 'Facebook', major: true, check: 'feed' },
  { key: 'mapquest', name: 'MapQuest', major: true, check: 'feed' },
  { key: 'yp.com', name: 'YP.com', major: true, check: 'feed' },
  { key: 'bbb', name: 'BBB', major: true, domain: 'bbb.org', check: 'dfs-organic' },
  { key: 'apple maps', name: 'Apple Maps', major: true, check: 'feed' },
  { key: 'tellows', name: 'Tellows', major: false, check: 'feed' },
  { key: 'showmelocal', name: 'ShowMeLocal', major: false, check: 'feed' },
  { key: 'cylex', name: 'Cylex', major: false, check: 'feed' },
  { key: 'brownbook.net', name: 'Brownbook.net', major: false, check: 'feed' },
  { key: 'hotfrog', name: 'Hotfrog', major: false, check: 'feed' },
  { key: 'n49', name: 'n49', major: false, check: 'feed' },
  { key: 'iglobal', name: 'iGlobal', major: false, check: 'feed' },
  { key: 'mylocalservices', name: 'MyLocalServices', major: false, check: 'feed' },
  { key: 'uscity.net', name: 'USCity.net', major: false, check: 'feed' },
  { key: 'merchantcircle', name: 'MerchantCircle', major: false, check: 'feed' },
  { key: 'tupalo', name: 'Tupalo', major: false, check: 'feed' },
  { key: 'citysquares', name: 'CitySquares', major: false, check: 'feed' },
  { key: 'chamberofcommerce.com', name: 'ChamberofCommerce.com', major: false, check: 'feed' },
  { key: '8coupons', name: '8coupons', major: false, check: 'feed' },
  { key: 'elocal', name: 'eLocal', major: false, check: 'feed' },
  { key: 'golocal247', name: 'GoLocal247', major: false, check: 'feed' },
  { key: 'yellowpagesgoesgreen', name: 'YellowPagesGoesGreen', major: false, check: 'feed' },
  { key: 'opendi', name: 'Opendi', major: false, check: 'feed' },
  { key: 'ezlocal', name: 'ezlocal', major: false, check: 'feed' },
  { key: 'hours.com', name: 'Hours.com', major: false, check: 'feed' },
  { key: 'judysbook', name: 'JudysBook', major: false, check: 'feed' },
  { key: 'acompio', name: 'Acompio', major: false, check: 'feed' },
  { key: 'pages24', name: 'Pages24', major: false, check: 'feed' },
  { key: 'findopen', name: 'FindOpen', major: false, check: 'feed' },
  { key: 'navmii', name: 'Navmii', major: false, check: 'feed' },
  { key: 'where to?', name: 'Where To?', major: false, check: 'feed' },
  { key: 'aroundme', name: 'AroundMe', major: false, check: 'feed' },
  { key: 'propertycapsule', name: 'PropertyCapsule', major: false, check: 'feed' },
  { key: 'waze', name: 'Waze', major: false, check: 'feed' },
]

export const CATEGORY_NAV: Array<{
  id: string
  key: string
  label: string
  short: string
}> = [
  { id: 'ai', key: 'aiVisibility', label: 'AI search visibility', short: 'AI' },
  { id: 'local', key: 'localVisibility', label: 'Local visibility', short: 'Local' },
  { id: 'capture', key: 'jobCapture', label: 'Job capture', short: 'Job' },
  { id: 'gbp', key: 'googleBusinessProfile', label: 'Google Business Profile', short: 'Google' },
  { id: 'reviews', key: 'reviews', label: 'Reviews', short: 'Reviews' },
  { id: 'website', key: 'websiteQuality', label: 'Website quality', short: 'Website' },
  { id: 'footprint', key: 'onlineFootprint', label: 'Listings & footprint', short: 'Listings' },
  { id: 'marketing', key: 'marketingSignals', label: 'Marketing tools', short: 'Marketing' },
]
