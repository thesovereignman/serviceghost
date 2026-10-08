/**
 * DataForSEO live client with per-lead cost cap, retries, and injectable fetch.
 * Never logs login/password.
 */

import { DFS_COST_USD } from './constants'
import { hasDataForSeoCreds, scorecardCostCapUsd } from './enabled'
import type { CostLogEntry } from './types'

const DFS_BASE = 'https://api.dataforseo.com/v3'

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
}

export class DataForSeoClient {
  private fetchImpl: typeof fetch
  private costCap: number
  private spent = 0
  readonly log: CostLogEntry[] = []
  private authHeader: string | null

  constructor(opts: DfsClientOptions = {}) {
    this.fetchImpl = opts.fetch ?? fetch
    this.costCap = opts.costCapUsd ?? scorecardCostCapUsd()
    const login = opts.login ?? process.env.DATAFORSEO_LOGIN
    const password = opts.password ?? process.env.DATAFORSEO_PASSWORD
    this.authHeader =
      login && password
        ? 'Basic ' + Buffer.from(`${login}:${password}`).toString('base64')
        : null
  }

  get totalCost(): number {
    return this.spent
  }

  canAfford(endpoint: string, tasks = 1): boolean {
    const unit = DFS_COST_USD[endpoint] ?? 0.01
    return this.spent + unit * tasks <= this.costCap + 1e-9
  }

  skip(endpoint: string, note: string): void {
    this.log.push({ endpoint, cost: 0, ok: false, skipped: true, note })
  }

  async post(endpoint: string, tasks: unknown[]): Promise<unknown | null> {
    const estimate = (DFS_COST_USD[endpoint] ?? 0.01) * Math.max(tasks.length, 1)
    if (this.spent + estimate > this.costCap + 1e-9) {
      this.skip(endpoint, `Would exceed cost cap (spent $${this.spent.toFixed(4)}, cap $${this.costCap.toFixed(2)})`)
      return null
    }
    if (!this.authHeader) {
      this.skip(endpoint, 'DataForSEO credentials not configured')
      return null
    }

    let lastError: string | null = null
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 28_000)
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
          await sleep(1000 * 2 ** attempt)
          continue
        }
        if (!res.ok) {
          const text = await res.text().catch(() => '')
          lastError = `HTTP ${res.status}`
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
          tasks?: Array<{ cost?: number }>
        }
        const cost =
          typeof json.cost === 'number'
            ? json.cost
            : json.tasks?.reduce((s, t) => s + (t.cost ?? 0), 0) || estimate
        this.spent += cost
        this.log.push({ endpoint, cost, ok: true })
        return json
      } catch (err) {
        lastError = err instanceof Error ? err.message : 'network error'
        if (attempt < 2) await sleep(1000 * 2 ** attempt)
      }
    }

    this.log.push({ endpoint, cost: 0, ok: false, note: lastError ?? 'failed' })
    return null
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function assertDfsReady(): void {
  if (!hasDataForSeoCreds()) {
    throw new Error('DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD must be set')
  }
}
