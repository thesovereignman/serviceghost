import { createHash } from 'node:crypto'

export type PullCache = Record<string, unknown>

export function pullCacheKey(endpoint: string, tasks: unknown[]): string {
  const hash = createHash('sha256')
    .update(JSON.stringify({ endpoint, tasks }))
    .digest('hex')
    .slice(0, 16)
  return `${endpoint}#${hash}`
}

export function isPullCache(value: unknown): value is PullCache {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}
