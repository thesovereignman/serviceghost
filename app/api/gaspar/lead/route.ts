import { NextResponse } from 'next/server'
import { captureGasparLead } from '@/lib/gaspar/capture'
import { isGasparEnabled } from '@/lib/gaspar/enabled'
import { hasGasparInternalAuth } from '@/lib/gaspar/internal-auth'

/**
 * Server tool target for the Pipecat bot (`capture_lead`).
 * Requires the shared bot secret. Dry-run unless GASPAR_LIVE_WRITES=true.
 */
export async function POST(request: Request) {
  if (!isGasparEnabled()) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  if (!hasGasparInternalAuth(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const result = await captureGasparLead(body)
  if (!result.ok) {
    const status = result.error === 'consent_required' ? 400 : 400
    return NextResponse.json(result, { status })
  }
  return NextResponse.json(result)
}
