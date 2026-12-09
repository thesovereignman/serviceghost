import { NextResponse, type NextRequest } from 'next/server'
import { drainQueuedJobs } from '@/lib/scorecard/autoflow/runner'
import { deliverPublishedGrowPreviews } from '@/lib/scorecard/grow-preview-delivery'
import { dispatchConfirmedGrow } from '@/lib/scorecard/confirmed-grow-queue'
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
  const [legacy, grow, delivery] = await Promise.allSettled([
    isScorecardAutoflowEnabled() ? drainQueuedJobs(2) : Promise.resolve({ skipped: true, reason: 'disabled' }),
    process.env.VERCEL_ENV === 'production' ? dispatchConfirmedGrow() : Promise.resolve('disabled'),
    process.env.VERCEL_ENV === 'production' ? deliverPublishedGrowPreviews() : Promise.resolve('disabled'),
  ])
  const ok = legacy.status === 'fulfilled' && grow.status === 'fulfilled' && delivery.status === 'fulfilled'
  return NextResponse.json({
    ok,
    ...(legacy.status === 'fulfilled' ? legacy.value : { error: 'Autoflow drain unavailable' }),
    growDelivery: delivery.status === 'fulfilled' ? delivery.value : 'unavailable',
    grow: grow.status === 'fulfilled' ? grow.value : 'unavailable',
  }, { status: ok ? 200 : 503 })
}
