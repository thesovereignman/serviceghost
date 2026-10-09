import { NextResponse } from 'next/server'
import {
  gasparBotUrl,
  gasparInternalSecret,
  isGasparEnabled,
} from '@/lib/gaspar/enabled'
import {
  GASPAR_SESSION_COOKIE,
  gasparSessionCookieOptions,
  mintGasparSession,
} from '@/lib/gaspar/session'

/**
 * Mint a short-lived widget session and return SmallWebRTC connect params.
 * Never returns the system prompt, LLM keys, or Fish/Deepgram credentials.
 * 404 when the public flag is off so previews without the flag stay inert.
 */
export async function POST(request: Request) {
  if (!isGasparEnabled()) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  if (!gasparInternalSecret()) {
    return NextResponse.json(
      { error: 'not_configured', detail: 'GASPAR_INTERNAL_SECRET (or SESSION_SECRET) is missing' },
      { status: 503 }
    )
  }

  const botUrl = gasparBotUrl()
  if (!botUrl) {
    return NextResponse.json(
      { error: 'bot_offline', detail: 'GASPAR_BOT_URL is not set' },
      { status: 503 }
    )
  }

  let sourcePage: string | undefined
  try {
    const body = (await request.json()) as { sourcePage?: unknown; requestData?: { sourcePage?: unknown } }
    const raw = body.sourcePage ?? body.requestData?.sourcePage
    if (typeof raw === 'string') sourcePage = raw.slice(0, 500)
  } catch {
    // empty body is fine
  }

  const token = mintGasparSession(sourcePage)
  const iceServers = [{ urls: 'stun:stun.l.google.com:19302' }]

  const response = NextResponse.json({
    transport: 'smallwebrtc',
    webrtcRequestParams: {
      endpoint: '/api/gaspar/webrtc',
    },
    iceConfig: { iceServers },
  })

  response.cookies.set(GASPAR_SESSION_COOKIE, token, gasparSessionCookieOptions())
  return response
}
