/**
 * Read-through cache for raw DataForSEO responses.
 * Table `dfs_cache` is staged (migration 0006) and is NOT applied yet.
 * Misses and missing-table errors are non-fatal.
 */

import { createHash } from 'node:crypto'
import { and, eq, gt } from 'drizzle-orm'

export const DFS_TTL_SERP_MS = 24 * 60 * 60 * 1000
export const DFS_TTL_PROFILE_MS = 72 * 60 * 60 * 1000
export const DFS_TTL_LABS_MS = 7 * 24 * 60 * 60 * 1000

export interface DfsCacheHit {
  response: unknown
  costUsd: number
}

export interface DfsCacheStore {
  get(endpoint: string, paramsHash: string): Promise<DfsCacheHit | null>
  set(row: {
    endpoint: string
    paramsHash: string
    response: unknown
    costUsd: number
    ttlMs: number
  }): Promise<void>
}

export function dfsParamsHash(endpoint: string, tasks: unknown[]): string {
  return createHash('sha256')
    .update(JSON.stringify({ endpoint, tasks }))
    .digest('hex')
}

export function dfsTtlMs(endpoint: string): number {
  if (/serp\/|llm_scraper|llm_responses|lighthouse/i.test(endpoint)) return DFS_TTL_SERP_MS
  if (/my_business|reviews/i.test(endpoint)) return DFS_TTL_PROFILE_MS
  if (/dataforseo_labs|backlinks/i.test(endpoint)) return DFS_TTL_LABS_MS
  return DFS_TTL_SERP_MS
}

export function memoryDfsCache(now: () => number = Date.now): DfsCacheStore {
  const rows = new Map<string, { hit: DfsCacheHit; expiresAt: number }>()
  return {
    async get(endpoint, paramsHash) {
      const row = rows.get(`${endpoint}#${paramsHash}`)
      if (!row || row.expiresAt <= now()) return null
      return row.hit
    },
    async set(row) {
      rows.set(`${row.endpoint}#${row.paramsHash}`, {
        hit: { response: row.response, costUsd: row.costUsd },
        expiresAt: now() + row.ttlMs,
      })
    },
  }
}

export function supabaseDfsCache(): DfsCacheStore {
  return {
    async get(endpoint, paramsHash) {
      try {
        const { db } = await import('@/db')
        const { dfsCache } = await import('@/db/schema')
        const [row] = await db
          .select()
          .from(dfsCache)
          .where(
            and(
              eq(dfsCache.endpoint, endpoint),
              eq(dfsCache.paramsHash, paramsHash),
              gt(dfsCache.expiresAt, new Date())
            )
          )
          .limit(1)
        if (!row) return null
        return { response: row.response, costUsd: Number(row.costUsd) || 0 }
      } catch {
        return null
      }
    },
    async set(row) {
      try {
        const { db } = await import('@/db')
        const { dfsCache } = await import('@/db/schema')
        const now = new Date()
        const expiresAt = new Date(now.getTime() + row.ttlMs)
        await db
          .insert(dfsCache)
          .values({
            endpoint: row.endpoint,
            paramsHash: row.paramsHash,
            response: row.response,
            costUsd: String(row.costUsd),
            fetchedAt: now,
            expiresAt,
          })
          .onConflictDoUpdate({
            target: [dfsCache.endpoint, dfsCache.paramsHash],
            set: {
              response: row.response,
              costUsd: String(row.costUsd),
              fetchedAt: now,
              expiresAt,
            },
          })
      } catch {
        /* table not applied yet, or write failed — never block a scorecard */
      }
    },
  }
}
