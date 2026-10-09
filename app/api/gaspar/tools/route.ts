import { NextResponse } from 'next/server'
import { gasparBookUrl } from '@/lib/gaspar/booking'
import { SCORECARD_PATH } from '@/lib/gaspar/facts'
import { isGasparEnabled } from '@/lib/gaspar/enabled'
import { hasGasparInternalAuth } from '@/lib/gaspar/internal-auth'
import { SITE_URL } from '@/lib/seo/site'

/**
 * Resolves client-card URLs for open_booking / show_scorecard.
 * The bot calls this so URL construction stays server-side.
 */
export async function POST(request: Request) {
  if (!isGasparEnabled()) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  if (!hasGasparInternalAuth(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  let body: { tool?: string; name?: string; email?: string; phone?: string } = {}
  try {
    body = (await request.json()) as typeof body
  } catch {
    body = {}
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || SITE_URL

  if (body.tool === 'show_scorecard') {
    return NextResponse.json({
      ok: true,
      url: `${origin.replace(/\/$/, '')}${SCORECARD_PATH}`,
      label: 'Free Job Leak Score',
    })
  }

  const url = gasparBookUrl(
    { name: body.name, email: body.email, phone: body.phone },
    origin
  )
  return NextResponse.json({
    ok: true,
    url,
    label: 'Fix My Leaks with Jason — 15 min',
  })
}