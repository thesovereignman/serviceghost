/**
 * DataForSEO upper-bound USD estimates used by canAfford / post.
 *
 * Ported from OpenSEO (MIT) `src/server/lib/dataforseo/pricing.ts` and
 * `src/shared/rank-tracking.ts` @ 89e5a00 (https://github.com/every-app/open-seo).
 * Copyright (c) OpenSEO contributors. Used under the MIT License.
 *
 * Prices are raw (pre-markup) USD from DataForSEO's per-account table and
 * measured bills (Sep 2026 / OpenSEO comments). Extra SERP pages are 75% of
 * the first-page rate; `site:` and other operators ×5; AI Overview adds one
 * first-page charge. Depth 20 + AIO live is therefore $0.0055, not $0.006.
 */

export const DFS_SERP_LIVE_PER_PAGE = 0.002
export const DFS_SERP_LIVE_EXTRA_PAGE = 0.0015
export const DFS_SERP_QUEUED_PER_PAGE = 0.0006
export const DFS_SERP_QUEUED_EXTRA_PAGE = 0.00045
export const DFS_SERP_PRIORITY_PER_PAGE = 0.0012
export const DFS_SERP_PRIORITY_EXTRA_PAGE = 0.0009
export const DFS_SITE_OPERATOR_MULTIPLIER = 5
export const DFS_AI_OVERVIEW_ADDON_PAGES = 1
export const DFS_LABS_TASK_USD = 0.012
export const DFS_LABS_ROW_USD = 0.00012
export const DFS_LABS_RANKED_KEYWORDS_BASE = DFS_LABS_TASK_USD
export const DFS_LABS_RANKED_KEYWORDS_PER_ITEM = DFS_LABS_ROW_USD
export const DFS_BACKLINKS_TASK_USD = 0.024
export const DFS_BACKLINKS_ROW_USD = 0.000036
export const DFS_REVIEWS_PER_10 = 0.00075
export const DFS_REVIEWS_PRIORITY_TASK_USD = 0.001
export const DFS_REVIEWS_PRIORITY_PER_10_USD = 0.0015
export const DFS_UPDATES_PRIORITY_TASK_USD = 0.003
export const DFS_UPDATES_PRIORITY_PER_10_USD = 0.0015
export const DFS_LIGHTHOUSE_LIVE_USD = 0.005
export const DFS_GBP_INFO_LIVE_USD = 0.0054
export const DFS_LLM_SCRAPER_LIVE_USD = 0.004
export const DFS_LLM_SCRAPER_QUEUED_USD = 0.0012
export const DFS_LLM_SCRAPER_PRIORITY_USD = 0.0024
export const DFS_PERPLEXITY_LIVE_USD = 0.006
export const DFS_MAPS_LIVE_USD = 0.002
export const DFS_MAPS_QUEUED_USD = 0.0006
export const DFS_MAPS_PRIORITY_USD = 0.0012

const SERP_OPERATOR_KEYWORD =
  /(allinanchor|allintext|allintitle|allinurl|cache|define|definition|filetype|id|inanchor|info|intext|intitle|inurl|link|site):/i

/** Published DataForSEO list prices used when the response has no `cost` field. */
export const DFS_COST_USD: Record<string, number> = {
  'serp/google/maps/live/advanced': DFS_MAPS_LIVE_USD,
  'serp/google/maps/task_post': DFS_MAPS_QUEUED_USD,
  'serp/google/organic/live/advanced': DFS_SERP_LIVE_PER_PAGE,
  'serp/google/organic/task_post': DFS_SERP_QUEUED_PER_PAGE,
  'business_data/google/my_business_info/live': DFS_GBP_INFO_LIVE_USD,
  'business_data/google/reviews/live': 0.00375,
  'business_data/google/reviews/task_post': 0.00375,
  'business_data/google/my_business_updates/task_post': 0.006,
  'ai_optimization/chat_gpt/llm_scraper/live/advanced': DFS_LLM_SCRAPER_LIVE_USD,
  'ai_optimization/chat_gpt/llm_scraper/task_post': DFS_LLM_SCRAPER_QUEUED_USD,
  'ai_optimization/gemini/llm_scraper/live/advanced': DFS_LLM_SCRAPER_LIVE_USD,
  'ai_optimization/gemini/llm_scraper/task_post': DFS_LLM_SCRAPER_QUEUED_USD,
  'ai_optimization/perplexity/llm_responses/live': DFS_PERPLEXITY_LIVE_USD,
  'dataforseo_labs/google/ranked_keywords/live': 0.0132,
  'dataforseo_labs/google/domain_rank_overview/live': DFS_LABS_TASK_USD + DFS_LABS_ROW_USD,
  'dataforseo_labs/google/keyword_overview/live': DFS_LABS_TASK_USD,
  'backlinks/summary/live': DFS_BACKLINKS_TASK_USD,
  'backlinks/referring_domains/live': DFS_BACKLINKS_TASK_USD,
  'on_page/lighthouse/live/json': DFS_LIGHTHOUSE_LIVE_USD,
}

export type SerpMethod = 'live' | 'queued' | 'priority'

export function serpKeywordCostMultiplier(keyword: string): number {
  return SERP_OPERATOR_KEYWORD.test(keyword) ? DFS_SITE_OPERATOR_MULTIPLIER : 1
}

export function costPerSerpAtDepth(depth: number, method: SerpMethod): number {
  const pages = Math.max(1, Math.ceil(depth / 10))
  if (method === 'queued') {
    return DFS_SERP_QUEUED_PER_PAGE + (pages - 1) * DFS_SERP_QUEUED_EXTRA_PAGE
  }
  if (method === 'priority') {
    return DFS_SERP_PRIORITY_PER_PAGE + (pages - 1) * DFS_SERP_PRIORITY_EXTRA_PAGE
  }
  return DFS_SERP_LIVE_PER_PAGE + (pages - 1) * DFS_SERP_LIVE_EXTRA_PAGE
}

export function estimateDfsCost(endpoint: string, tasks: unknown[] = [{}]): number {
  const list = tasks.length ? tasks : [{}]
  return list.reduce((sum: number, task) => sum + estimateOne(endpoint, task), 0)
}

function estimateOne(endpoint: string, task: unknown): number {
  const t = task && typeof task === 'object' ? (task as Record<string, unknown>) : {}
  const priority = Number(t.priority) === 2 ? 'priority' : null

  if (endpoint.includes('serp/google/organic')) {
    const depth = typeof t.depth === 'number' ? t.depth : 10
    const method: SerpMethod = endpoint.includes('task_post')
      ? priority ?? 'queued'
      : 'live'
    let cost = costPerSerpAtDepth(depth, method)
    if (t.load_async_ai_overview) {
      const aioBase =
        method === 'live'
          ? DFS_SERP_LIVE_PER_PAGE
          : method === 'priority'
            ? DFS_SERP_PRIORITY_PER_PAGE
            : DFS_SERP_QUEUED_PER_PAGE
      cost += aioBase * DFS_AI_OVERVIEW_ADDON_PAGES
    }
    cost *= serpKeywordCostMultiplier(String(t.keyword ?? ''))
    return cost
  }

  if (endpoint.includes('serp/google/maps')) {
    if (endpoint.includes('task_post') || priority) {
      return Number(t.priority) === 2 || priority === 'priority'
        ? DFS_MAPS_PRIORITY_USD
        : DFS_MAPS_QUEUED_USD
    }
    return DFS_MAPS_LIVE_USD
  }

  if (endpoint.includes('dataforseo_labs/google/ranked_keywords')) {
    const limit = typeof t.limit === 'number' ? t.limit : 0
    return DFS_LABS_TASK_USD + DFS_LABS_ROW_USD * limit
  }

  if (endpoint.includes('dataforseo_labs/google/domain_rank_overview')) {
    return DFS_LABS_TASK_USD + DFS_LABS_ROW_USD
  }

  if (endpoint.includes('dataforseo_labs/google/keyword_overview')) {
    const keywords = Array.isArray(t.keywords) ? t.keywords.length : 1
    return DFS_LABS_TASK_USD + DFS_LABS_ROW_USD * keywords
  }

  if (endpoint.includes('google/reviews')) {
    const depth = typeof t.depth === 'number' ? t.depth : 10
    const pages = Math.max(1, Math.ceil(depth / 10))
    if (Number(t.priority) === 2) {
      return DFS_REVIEWS_PRIORITY_TASK_USD + pages * DFS_REVIEWS_PRIORITY_PER_10_USD
    }
    return DFS_REVIEWS_PER_10 * pages
  }

  if (endpoint.includes('my_business_updates')) {
    const depth = typeof t.depth === 'number' ? t.depth : 20
    return DFS_UPDATES_PRIORITY_TASK_USD + Math.ceil(depth / 10) * DFS_UPDATES_PRIORITY_PER_10_USD
  }

  if (endpoint.includes('llm_scraper')) {
    if (endpoint.includes('task_post')) {
      return Number(t.priority) === 2 ? DFS_LLM_SCRAPER_PRIORITY_USD : DFS_LLM_SCRAPER_QUEUED_USD
    }
    return DFS_LLM_SCRAPER_LIVE_USD
  }

  if (endpoint.includes('backlinks/')) {
    const limit = typeof t.limit === 'number' ? t.limit : 1
    return DFS_BACKLINKS_TASK_USD + DFS_BACKLINKS_ROW_USD * limit
  }

  return DFS_COST_USD[endpoint] ?? 0.01
}

export function queuedPair(
  liveEndpoint: string
): { post: string; get: (taskId: string) => string } | null {
  if (liveEndpoint === 'serp/google/organic/live/advanced') {
    return {
      post: 'serp/google/organic/task_post',
      get: (id) => `serp/google/organic/task_get/advanced/${id}`,
    }
  }
  if (liveEndpoint === 'serp/google/maps/live/advanced') {
    return {
      post: 'serp/google/maps/task_post',
      get: (id) => `serp/google/maps/task_get/advanced/${id}`,
    }
  }
  if (liveEndpoint === 'ai_optimization/chat_gpt/llm_scraper/live/advanced') {
    return {
      post: 'ai_optimization/chat_gpt/llm_scraper/task_post',
      get: (id) => `ai_optimization/chat_gpt/llm_scraper/task_get/advanced/${id}`,
    }
  }
  if (liveEndpoint === 'ai_optimization/gemini/llm_scraper/live/advanced') {
    return {
      post: 'ai_optimization/gemini/llm_scraper/task_post',
      get: (id) => `ai_optimization/gemini/llm_scraper/task_get/advanced/${id}`,
    }
  }
  return null
}

export function zoomFromSpacingMiles(miles: number): number {
  if (miles <= 1) return 14
  if (miles <= 2) return 13
  if (miles <= 5) return 12
  return 11
}
