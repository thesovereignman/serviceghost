/**
 * DataForSEO live client with per-lead cost cap, retries, and injectable fetch.
 * Never logs login/password.
 */

import { estimateDfsCost } from './constants'
import { dfsParamsHash, dfsTtlMs, type DfsCacheStore } from './dfs-cache'
import { queuedPair } from './dfs-pricing'
import { hasDataForSeoCreds, scorecardCostCapUsd } from './enabled'
import { pullCacheKey, type PullCache } from './pulls'
import type { CostLogEntry } from './types'

const DFS_BASE = 'https://api.dataforseo.com/v3'
const LLM_TIMEOUT_MS = 120_000
const DEFAULT_TIMEOUT_MS = 60_000
const OK_TASK_CODE = 20000

export class CostCapError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CostCapError'
  }
}

export interface DfsClientOptions {
  fetch?: typeof fetch
  costCapUsd?: number
  login?: string
  password?: string
  pulls?: PullCache
  onPullsUpdate?: (pulls: PullCache) => void | Promise<void>
  /** Test-only timeout overrides (milliseconds). */
  timeouts?: { llm?: number; default?: number }
  okTaskCodes?: number[]
  sleep?: (ms: number) => Promise<void>
  /** Cross-job DataForSEO cache (dfs_cache). Optional; misses are non-fatal. */
  dfsCache?: DfsCacheStore
}

export interface PostOptions {
  okTaskCodes?: number[]
  cache?: boolean
}

const PENDING_TASK_CODES = new Set([20100, 40601, 40602])

export class DataForSeoClient {
  private fetchImpl: typeof fetch
  private costCap: number
  private spent = 0
  private reserved = 0
  readonly log: CostLogEntry[] = []
  private authHeader: string | null
  private pulls: PullCache
  private onPullsUpdate?: (pulls: PullCache) => void | Promise<void>
  private timeouts: { llm: number; default: number }
  private okTaskCodes: number[]
  private sleepFn: (ms: number) => Promise<void>
  private dfsCache?: DfsCacheStore

  constructor(opts: DfsClientOptions = {}) {
    this.fetchImpl = opts.fetch ?? fetch
    this.costCap = opts.costCapUsd ?? scorecardCostCapUsd()
    const login = opts.login ?? process.env.DATAFORSEO_LOGIN
    const password = opts.password ?? process.env.DATAFORSEO_PASSWORD
    this.authHeader =
      login && password
        ? 'Basic ' + Buffer.from(`${login}:${password}`).toString('base64')
        : null
    this.pulls = { ...(opts.pulls ?? {}) }
    this.onPullsUpdate = opts.onPullsUpdate
    this.timeouts = {
      llm: opts.timeouts?.llm ?? LLM_TIMEOUT_MS,
      default: opts.timeouts?.default ?? DEFAULT_TIMEOUT_MS,
    }
    this.okTaskCodes = opts.okTaskCodes ?? [OK_TASK_CODE]
    this.sleepFn = opts.sleep ?? sleep
    this.dfsCache = opts.dfsCache
  }

  get totalCost(): number {
    return this.spent
  }

  getPulls(): PullCache {
    return this.pulls
  }

  canAfford(endpoint: string, tasks: unknown[] | number = 1): boolean {
    const estimate = this.estimate(endpoint, tasks)
    return this.spent + this.reserved + estimate <= this.costCap + 1e-9
  }

  skip(endpoint: string, note: string): void {
    this.log.push({ endpoint, cost: 0, ok: false, skipped: true, note })
  }

  async post(
    endpoint: string,
    tasks: unknown[],
    postOpts?: PostOptions
  ): Promise<unknown | null> {
    const key = pullCacheKey(endpoint, tasks)
    if (postOpts?.cache !== false && Object.prototype.hasOwnProperty.call(this.pulls, key)) {
      this.log.push({ endpoint, cost: 0, ok: true, note: 'checkpoint reuse' })
      return this.pulls[key]
    }

    if (postOpts?.cache !== false && this.dfsCache) {
      const hash = dfsParamsHash(endpoint, tasks)
      const hit = await this.dfsCache.get(endpoint, hash)
      if (hit) {
        this.log.push({ endpoint, cost: 0, ok: true, note: 'dfs_cache hit' })
        this.pulls[key] = hit.response
        return hit.response
      }
    }

    const estimate = this.estimate(endpoint, tasks)
    if (!this.reserve(estimate)) {
      this.skip(
        endpoint,
        `Would exceed cost cap (spent $${this.spent.toFixed(4)}, reserved $${this.reserved.toFixed(4)}, cap $${this.costCap.toFixed(2)})`
      )
      return null
    }
    if (!this.authHeader) {
      this.release(estimate)
      this.skip(endpoint, 'DataForSEO credentials not configured')
      return null
    }

    const okCodes = postOpts?.okTaskCodes ?? this.okTaskCodes
    const live = endpoint.includes('/live')
    let lastError: string | null = null

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), this.timeoutMs(endpoint))
        const res = await this.fetchImpl(`${DFS_BASE}/${endpoint}`, {
          method: 'POST',
          headers: {
            Authorization: this.authHeader,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(tasks),
          signal: controller.signal,
        })
        clearTimeout(timer)

        if (res.status === 429 || res.status >= 500) {
          lastError = `HTTP ${res.status}`
          await this.sleepFn(1000 * 2 ** attempt)
          continue
        }
        if (!res.ok) {
          const text = await res.text().catch(() => '')
          lastError = `HTTP ${res.status}`
          this.release(estimate)
          this.log.push({
            endpoint,
            cost: 0,
            ok: false,
            note: `HTTP ${res.status} ${text.slice(0, 120)}`.trim(),
          })
          return null
        }

        const json = (await res.json()) as {
          cost?: number
          tasks?: Array<{ cost?: number; status_code?: number }>
        }
        const task0 = json.tasks?.[0]
        if (task0 && typeof task0.status_code === 'number' && !okCodes.includes(task0.status_code)) {
          const cost =
            typeof json.cost === 'number'
              ? json.cost
              : json.tasks?.reduce((s, t) => s + (t.cost ?? 0), 0) || 0
          this.commit(cost, estimate)
          this.log.push({
            endpoint,
            cost,
            ok: false,
            note: `task status_code ${task0.status_code}`,
          })
          return null
        }

        const cost =
          typeof json.cost === 'number'
            ? json.cost
            : json.tasks?.reduce((s, t) => s + (t.cost ?? 0), 0) || estimate
        this.commit(cost, estimate)
        this.log.push({ endpoint, cost, ok: true })
        if (postOpts?.cache !== false) {
          this.pulls[key] = json
          await this.onPullsUpdate?.(this.pulls)
          await this.writePersistent(endpoint, tasks, json, cost)
        }
        return json
      } catch (err) {
        lastError = err instanceof Error ? err.message : 'network error'
        if (isAbortOrTimeout(err) && live) {
          break
        }
        if (attempt < 2) await this.sleepFn(1000 * 2 ** attempt)
      }
    }

    this.release(estimate)
    this.log.push({ endpoint, cost: 0, ok: false, note: lastError ?? 'failed' })
    return null
  }

  /**
   * Standard/Priority queue: task_post then poll task_get. Caches the finished
   * result under the POST params key so a re-run does not pay twice.
   */
  async postAndGet(
    postEndpoint: string,
    getPath: (taskId: string) => string,
    tasks: unknown[],
    opts: {
      okPostCodes?: number[]
      maxWaitMs?: number
      intervalMs?: number
    } = {}
  ): Promise<unknown | null> {
    const key = pullCacheKey(postEndpoint, tasks)
    if (Object.prototype.hasOwnProperty.call(this.pulls, key)) {
      this.log.push({ endpoint: postEndpoint, cost: 0, ok: true, note: 'checkpoint reuse' })
      return this.pulls[key]
    }
    if (this.dfsCache) {
      const hash = dfsParamsHash(postEndpoint, tasks)
      const hit = await this.dfsCache.get(postEndpoint, hash)
      if (hit) {
        this.log.push({ endpoint: postEndpoint, cost: 0, ok: true, note: 'dfs_cache hit' })
        this.pulls[key] = hit.response
        return hit.response
      }
    }

    const posted = await this.post(postEndpoint, tasks, {
      cache: false,
      okTaskCodes: opts.okPostCodes ?? [20100, 20000],
    })
    if (!posted) return null
    const taskIds = readTaskIds(posted)
    if (!taskIds.length) {
      this.log.push({ endpoint: postEndpoint, cost: 0, ok: false, note: 'task_post returned no id' })
      return null
    }

    const maxWaitMs = opts.maxWaitMs ?? 90_000
    const intervalMs = opts.intervalMs ?? 2_000
    const deadline = Date.now() + maxWaitMs
    const finished: unknown[] = []
    const pending = new Set(taskIds)

    while (pending.size && Date.now() <= deadline) {
      for (const taskId of [...pending]) {
        const getEndpoint = getPath(taskId)
        const got = await this.get(getEndpoint)
        const code = readTaskCode(got)
        if (code === OK_TASK_CODE && got) {
          const task = (got as { tasks?: unknown[] }).tasks?.[0] ?? got
          finished.push(task)
          pending.delete(taskId)
          continue
        }
        if (code != null && !PENDING_TASK_CODES.has(code)) {
          this.log.push({
            endpoint: getEndpoint,
            cost: 0,
            ok: false,
            note: `task status_code ${code}`,
          })
          pending.delete(taskId)
        }
      }
      if (!pending.size) break
      if (Date.now() + intervalMs > deadline) break
      await this.sleepFn(intervalMs)
    }

    if (pending.size && !finished.length) {
      this.log.push({
        endpoint: getPath(taskIds[0]!),
        cost: 0,
        ok: false,
        note: 'Not checked yet (queued task did not finish in time)',
      })
      return null
    }

    const combined = { tasks: finished }
    this.pulls[key] = combined
    await this.onPullsUpdate?.(this.pulls)
    await this.writePersistent(postEndpoint, tasks, combined, 0)
    return combined
  }

  /** Live endpoint, or the matching standard-queue pair when `queued` is true. */
  async postPreferQueued(
    liveEndpoint: string,
    tasks: unknown[],
    opts: { queued: boolean; maxWaitMs?: number; intervalMs?: number } = { queued: false }
  ): Promise<unknown | null> {
    if (opts.queued) {
      const pair = queuedPair(liveEndpoint)
      if (pair) {
        return this.postAndGet(pair.post, pair.get, tasks, {
          maxWaitMs: opts.maxWaitMs,
          intervalMs: opts.intervalMs,
        })
      }
    }
    return this.post(liveEndpoint, tasks)
  }

  async get(endpoint: string): Promise<unknown | null> {
    if (!this.authHeader) {
      this.skip(endpoint, 'DataForSEO credentials not configured')
      return null
    }
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), this.timeouts.default)
      const res = await this.fetchImpl(`${DFS_BASE}/${endpoint}`, {
        method: 'GET',
        headers: { Authorization: this.authHeader },
        signal: controller.signal,
      })
      clearTimeout(timer)
      if (!res.ok) {
        this.log.push({ endpoint, cost: 0, ok: false, note: `HTTP ${res.status}` })
        return null
      }
      return (await res.json()) as unknown
    } catch (err) {
      this.log.push({
        endpoint,
        cost: 0,
        ok: false,
        note: err instanceof Error ? err.message : 'network error',
      })
      return null
    }
  }

  private estimate(endpoint: string, tasks: unknown[] | number): number {
    const list = typeof tasks === 'number' ? Array.from({ length: Math.max(tasks, 1) }, () => ({})) : tasks
    return estimateDfsCost(endpoint, list)
  }

  private reserve(estimate: number): boolean {
    if (this.spent + this.reserved + estimate > this.costCap + 1e-9) return false
    this.reserved += estimate
    return true
  }

  private release(estimate: number): void {
    this.reserved = Math.max(0, this.reserved - estimate)
  }

  private commit(actual: number, estimate: number): void {
    this.spent += actual
    this.release(estimate)
  }

  private timeoutMs(endpoint: string): number {
    if (endpoint.includes('llm_scraper')) return this.timeouts.llm
    return this.timeouts.default
  }

  private async writePersistent(
    endpoint: string,
    tasks: unknown[],
    response: unknown,
    costUsd: number
  ): Promise<void> {
    if (!this.dfsCache) return
    try {
      await this.dfsCache.set({
        endpoint,
        paramsHash: dfsParamsHash(endpoint, tasks),
        response,
        costUsd,
        ttlMs: dfsTtlMs(endpoint),
      })
    } catch {
      /* never block a scorecard on cache writes */
    }
  }
}

function readTaskIds(raw: unknown): string[] {
  const tasks = (raw as { tasks?: Array<{ id?: string }> })?.tasks ?? []
  return tasks.map((t) => t.id).filter((id): id is string => typeof id === 'string' && id.length > 0)
}

function readTaskCode(raw: unknown): number | null {
  const code = (raw as { tasks?: Array<{ status_code?: number }> })?.tasks?.[0]?.status_code
  return typeof code === 'number' ? code : null
}

function isAbortOrTimeout(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const name = 'name' in err ? String(err.name) : ''
  const message = err instanceof Error ? err.message : String(err)
  return name === 'AbortError' || /aborted|timeout|Timeout/i.test(message)
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function assertDfsReady(): void {
  if (!hasDataForSeoCreds()) {
    throw new Error('DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD must be set')
  }
}
