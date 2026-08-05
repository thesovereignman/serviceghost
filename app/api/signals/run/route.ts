import { NextResponse, type NextRequest } from 'next/server'
import { generateHealthSignals } from '@/lib/signals/health'

/**
 * Signal generation cron — runs daily (see vercel.json -> crons).
 *
 * Sweeps all non-archived tenants through the rule set in
 * lib/signals/health.ts and writes new open signals. Idempotent:
 * an open signal of the same type blocks duplicates, so re-runs
 * (manual or cron retry) are safe.
 *
 * Auth: `Authorization: Bearer ${CRON_SECRET}` — same pattern as
 * /api/recover-stuck-jobs; Vercel sets the header on cron requests.
 */

function authorized(request: NextRequest): boolean {
  const header = request.headers.get('authorization')
  if (!process.env.CRON_SECRET) return false
  return header === `Bearer ${process.env.CRON_SECRET}`
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  try {
    const written = await generateHealthSignals()
    console.log('[signals] run complete', { written })
    return NextResponse.json({ ok: true, written })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[signals] run failed', { message, raw: err })
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}
