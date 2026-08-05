import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { db } from '@/db'
import { sql } from 'drizzle-orm'
import { env } from '@/lib/env'

/**
 * Liveness + readiness probe.
 *
 * Two-tier check:
 *   - default (no params) — public liveness ping. Confirms the function
 *     spun up. No DB call, no auth required. Use this for uptime monitors
 *     and load balancers.
 *   - `?deep=1` — privileged readiness check. Runs `SELECT 1` against
 *     Postgres and includes latency. Requires `Authorization: Bearer ${CRON_SECRET}`
 *     so the public liveness endpoint can't be used to spam the DB.
 *
 * Always returns JSON, even on errors, so monitors can parse.
 */
function hasCronAuth(request: Request): boolean {
  const header = request.headers.get('authorization')
  if (!header) return false
  const expected = `Bearer ${env.CRON_SECRET}`
  const a = Buffer.from(header)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const deep = url.searchParams.get('deep') === '1'

  if (deep && !hasCronAuth(request)) {
    return NextResponse.json(
      { status: 'unauthorized' },
      { status: 401, headers: { 'WWW-Authenticate': 'Bearer realm="health"' } }
    )
  }

  const payload: Record<string, unknown> = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    region: process.env.VERCEL_REGION ?? 'unknown',
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
  }

  if (deep) {
    try {
      const startedAt = Date.now()
      await db.execute(sql`SELECT 1 AS ok`)
      payload.db = { ok: true, latencyMs: Date.now() - startedAt }
    } catch (err) {
      payload.status = 'degraded'
      payload.db = {
        ok: false,
        error: err instanceof Error ? err.message : 'unknown',
      }
      return NextResponse.json(payload, { status: 503 })
    }
  }

  return NextResponse.json(payload)
}
