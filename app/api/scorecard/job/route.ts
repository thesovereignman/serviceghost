import { NextResponse } from 'next/server'
import { isScorecardAutoflowEnabled } from '@/lib/scorecard/autoflow/enabled'
import { runScorecardJob } from '@/lib/scorecard/autoflow/runner'

export const maxDuration = 300
export const runtime = 'nodejs'

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return request.headers.get('authorization') === `Bearer ${secret}`
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  if (!isScorecardAutoflowEnabled()) {
    return NextResponse.json(
      { success: false, error: 'SCORECARD_AUTOFLOW_ENABLED is not true' },
      { status: 503 }
    )
  }

  let body: { leadId?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  if (!body.leadId) {
    return NextResponse.json({ error: 'Missing leadId' }, { status: 400 })
  }

  const result = await runScorecardJob(body.leadId, { manual: true })
  return NextResponse.json(result, { status: result.success ? 200 : 500 })
}
