import { sql } from 'drizzle-orm'
import type { db as Db } from '@/db'

type Tx = Parameters<Parameters<typeof Db.transaction>[0]>[0]

export type GrowJobSource = 'jason-report-grow' | 'assessment'
export type GrowSkipReason = 'daily_cap' | 'host_30d'

export const GROW_LIMIT_TIME_ZONE = 'America/Los_Angeles'
export const GROW_HOST_WINDOW_DAYS = 30
const DEFAULT_DAILY_CAP = 5

/** SCORECARD_GROW_DAILY_CAP, default 5. A non-numeric or negative value falls back to 5. */
export function growDailyCap(raw = process.env.SCORECARD_GROW_DAILY_CAP): number {
  if (raw === undefined || raw.trim() === '') return DEFAULT_DAILY_CAP
  const n = Number(raw)
  return Number.isInteger(n) && n >= 0 ? n : DEFAULT_DAILY_CAP
}

/** One business = one host: lower case, no leading www. */
export function growBusinessHost(origin: string): string {
  return new URL(origin).hostname.toLowerCase().replace(/^www\./, '')
}

/**
 * Decide inside the confirming transaction whether this job may run.
 * A transaction-scoped advisory lock serializes every confirmation, so
 * concurrent confirms cannot exceed the cap or both claim one host.
 * Skipped jobs never count toward either limit.
 */
export async function decideGrowLimit(tx: Tx, businessHost: string): Promise<GrowSkipReason | null> {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended('sg_grow_scorecard_jobs:limits', 0))`)
  const [row] = await tx.execute<{ today: number; same_host: number }>(sql`
    SELECT
      count(*) FILTER (WHERE created_at >= (date_trunc('day', now() AT TIME ZONE ${GROW_LIMIT_TIME_ZONE}) AT TIME ZONE ${GROW_LIMIT_TIME_ZONE}))::int AS today,
      count(*) FILTER (WHERE business_host = ${businessHost}
        AND created_at > now() - make_interval(days => ${GROW_HOST_WINDOW_DAYS}))::int AS same_host
    FROM sg_grow_scorecard_jobs
    WHERE state <> 'skipped' AND created_at > now() - make_interval(days => ${GROW_HOST_WINDOW_DAYS})
  `)
  if (Number(row?.same_host ?? 0) > 0) return 'host_30d'
  if (Number(row?.today ?? 0) >= growDailyCap()) return 'daily_cap'
  return null
}
