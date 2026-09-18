import { timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { platformEnabled } from '@/lib/platform/auth'
import { runNextOpportunitySync } from '@/lib/platform/opportunity-sync'

/**
 * Customer CRM collection worker.
 *
 * Runs queued opportunity sync jobs owners requested in the portal. This is a
 * trusted worker entry point, never a browser-callable action: authorization is
 * `Authorization: Bearer ${CRON_SECRET}`, the same header Vercel sets on cron
 * requests (see /api/recover-stuck-jobs).
 *
 * The worker only reads a customer's own authorized CRM. It never sends,
 * publishes or spends, and it never advances a decision. Each job carries its
 * own lease, so a crashed or superseded invocation cannot commit a result.
 * Claiming is per-job, so one failing tenant cannot block the rest of the batch.
 */

const MAX_JOBS_PER_INVOCATION = 5

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header = request.headers.get('authorization') ?? ''
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(header)
  return expected.length === received.length && timingSafeEqual(expected, received)
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  if (!platformEnabled()) return NextResponse.json({ error: 'platform_disabled' }, { status: 503 })

  // Job identifiers and states only. Snapshot contents, customer records and
  // credentials never enter a worker response or the server log.
  const processed: { jobId: string; state: string }[] = []
  try {
    for (let run = 0; run < MAX_JOBS_PER_INVOCATION; run++) {
      const result = await runNextOpportunitySync()
      if (!result) break
      processed.push(result)
    }
  } catch (error) {
    console.error('[platform-sync] worker aborted', { processed: processed.length, message: error instanceof Error ? error.message : 'unknown error' })
    return NextResponse.json({ ok: false, processed, error: 'worker_error' }, { status: 500 })
  }
  return NextResponse.json({ ok: true, processed })
}
