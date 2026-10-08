/**
 * POST /api/scorecard/job — Enqueue or execute scorecard generation
 * 
 * Called by assessment submission flow (fire-and-forget) or by a cron.
 * Idempotent: safe to retry for the same leadId.
 */

import { NextResponse } from 'next/server'
import { runScorecardJob, isAutoScorecardEnabled, hasDataForSEOCreds } from '@/lib/scorecard/runner'
import { env } from '@/lib/env'

export async function POST(request: Request) {
  // Verify CRON_SECRET for security (only internal calls)
  const authHeader = request.headers.get('authorization')
  const expectedAuth = `Bearer ${env.CRON_SECRET}`
  
  if (authHeader !== expectedAuth) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // Check if auto-scorecard is enabled
  if (!isAutoScorecardEnabled()) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'SCORECARD_AUTOFLOW_ENABLED is not set to "true"' 
      },
      { status: 503 }
    )
  }

  // Parse request body
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 }
    )
  }

  const { leadId, website, city, trade } = body

  if (!leadId || !website) {
    return NextResponse.json(
      { error: 'Missing required fields: leadId, website' },
      { status: 400 }
    )
  }

  // Check DataForSEO availability
  if (!hasDataForSEOCreds()) {
    console.warn(
      '[scorecard-job] DataForSEO credentials not configured — cannot generate scorecard. ' +
      'Set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD in Vercel env.'
    )
    return NextResponse.json(
      { 
        success: false, 
        error: 'DataForSEO credentials not configured',
        degraded: true,
      },
      { status: 503 }
    )
  }

  // Run the job
  const result = await runScorecardJob({
    leadId,
    website,
    city,
    trade,
  })

  if (!result.success) {
    return NextResponse.json(
      { 
        success: false, 
        error: result.error,
      },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    leadId,
  })
}
