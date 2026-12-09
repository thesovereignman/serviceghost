import { NextResponse, type NextRequest } from 'next/server'
import { drainQueuedJobs } from '@/lib/scorecard/autoflow/runner'
import { deliverPublishedGrowPreviews } from '@/lib/scorecard/grow-preview-delivery'
import { dispatchConfirmedGrow } from '@/lib/scorecard/confirmed-grow-queue'
import { isScorecardAutoflowEnabled } from '@/lib/scorecard/autoflow/enabled'
import { isConfirmedGrowDeliveryConfigured } from '@/lib/scorecard/confirmed-grow-config'
import { countStuckGrowJobs, processGrowNotices } from '@/lib/scorecard/grow-notices'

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
  const production = process.env.VERCEL_ENV === 'production'
  // Nothing below touches sg_grow_scorecard_jobs until the lane is configured, so the
  // cron stays healthy before the migration is applied.
  const growOn = production && isConfirmedGrowDeliveryConfigured()
  const [legacy, grow, delivery, notices, stuck] = await Promise.allSettled([
    isScorecardAutoflowEnabled() ? drainQueuedJobs(2) : Promise.resolve({ skipped: true, reason: 'disabled' }),
    production ? dispatchConfirmedGrow() : Promise.resolve('disabled'),
    production ? deliverPublishedGrowPreviews() : Promise.resolve('disabled'),
    // Alerts and "we're building it" emails for newly confirmed requests.
    growOn ? processGrowNotices() : Promise.resolve('disabled' as const),
    growOn ? countStuckGrowJobs() : Promise.resolve(null),
  ])
  const ok = [legacy, grow, delivery, notices, stuck].every(r => r.status === 'fulfilled')
  return NextResponse.json({
    ok,
    ...(legacy.status === 'fulfilled' ? legacy.value : { error: 'Autoflow drain unavailable' }),
    growDelivery: delivery.status === 'fulfilled' ? delivery.value : 'unavailable',
    grow: grow.status === 'fulfilled' ? grow.value : 'unavailable',
    growNotices: notices.status === 'fulfilled' ? notices.value : 'unavailable',
    // Accepted by the routine more than 24 h ago and still not delivered.
    growStuck: stuck.status === 'fulfilled' ? stuck.value : 'unavailable',
  }, { status: ok ? 200 : 503 })
}
