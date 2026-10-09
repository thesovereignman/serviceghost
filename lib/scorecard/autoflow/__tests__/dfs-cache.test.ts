import { describe, expect, it } from 'vitest'
import { DataForSeoClient } from '../client'
import { DFS_TTL_LABS_MS, DFS_TTL_PROFILE_MS, DFS_TTL_SERP_MS, dfsTtlMs, memoryDfsCache } from '../dfs-cache'

function json(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

describe('dfs_cache TTLs', () => {
  it('uses 24h for SERP / Maps / LLM, 72h for GBP / reviews, 7d for Labs / backlinks', () => {
    expect(dfsTtlMs('serp/google/organic/task_post')).toBe(DFS_TTL_SERP_MS)
    expect(dfsTtlMs('serp/google/maps/live/advanced')).toBe(DFS_TTL_SERP_MS)
    expect(dfsTtlMs('ai_optimization/chat_gpt/llm_scraper/task_post')).toBe(DFS_TTL_SERP_MS)
    expect(dfsTtlMs('business_data/google/my_business_info/live')).toBe(DFS_TTL_PROFILE_MS)
    expect(dfsTtlMs('business_data/google/reviews/task_post')).toBe(DFS_TTL_PROFILE_MS)
    expect(dfsTtlMs('dataforseo_labs/google/domain_rank_overview/live')).toBe(DFS_TTL_LABS_MS)
    expect(dfsTtlMs('backlinks/summary/live')).toBe(DFS_TTL_LABS_MS)
  })
})

describe('DataForSeoClient dfs_cache', () => {
  it('reuses a cached response and does not call the network or spend', async () => {
    const cache = memoryDfsCache()
    let calls = 0
    const fetchImpl = (async () => {
      calls += 1
      return json({ cost: 0.0054, tasks: [{ status_code: 20000, cost: 0.0054, result: [] }] })
    }) as typeof fetch
    const first = new DataForSeoClient({
      fetch: fetchImpl,
      costCapUsd: 1,
      login: 'user',
      password: 'pass',
      dfsCache: cache,
    })
    await first.post('business_data/google/my_business_info/live', [{ keyword: 'Harbor HVAC' }])
    expect(calls).toBe(1)
    expect(first.totalCost).toBeCloseTo(0.0054)

    const second = new DataForSeoClient({
      fetch: fetchImpl,
      costCapUsd: 1,
      login: 'user',
      password: 'pass',
      dfsCache: cache,
    })
    const hit = await second.post('business_data/google/my_business_info/live', [{ keyword: 'Harbor HVAC' }])
    expect(hit).toBeTruthy()
    expect(calls).toBe(1)
    expect(second.totalCost).toBe(0)
    expect(second.log.some((e) => e.note === 'dfs_cache hit')).toBe(true)
  })
})
