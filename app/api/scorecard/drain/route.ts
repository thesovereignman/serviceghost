import { NextResponse, type NextRequest } from 'next/server'
import { drainQueuedJobs } from '@/lib/scorecard/autoflow/runner'
import { isScorecardAutoflowEnabled } from '@/lib/scorecard/autoflow/enabled'

export const maxDuration = 300
export const runtime = 'nodejs'

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return request.headers.get('authorization') === `Bearer ${secret}`
}

/** Cron: pick up queued / stale-running Scorecard 3.0 jobs. Skips failed. No-ops when off. */
export async function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  if (!isScorecardAutoflowEnabled()) {
    return NextResponse.json({ ok: true, skipped: true, reason: 'disabled' })
  }
  const result = await drainQueuedJobs(2)
  return NextResponse.json({ ok: true, ...result })
}
