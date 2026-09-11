import { NextRequest, NextResponse } from 'next/server'
import { env } from '@/lib/env'
import { processScorecardRun } from '@/lib/scorecard/run'

/**
 * Process a queued scorecard run (cron retry or manual trigger).
 * Auth: Authorization: Bearer ${CRON_SECRET}
 */
export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization')
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null
  if (!token || token !== env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let runId: string | undefined
  try {
    const body = await req.json()
    runId = typeof body.runId === 'string' ? body.runId : undefined
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!runId) {
    return NextResponse.json({ error: 'runId required' }, { status: 400 })
  }

  await processScorecardRun(runId)
  return NextResponse.json({ ok: true, runId })
}
