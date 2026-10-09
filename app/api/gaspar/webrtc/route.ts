import { NextResponse } from 'next/server'
import { gasparBotUrl, isGasparEnabled } from '@/lib/gaspar/enabled'
import { bearerForBot } from '@/lib/gaspar/internal-auth'
import { GASPAR_SESSION_COOKIE, readGasparSession } from '@/lib/gaspar/session'

/**
 * Proxy WebRTC signaling (POST offer / PATCH ICE) to the Pipecat bot.
 * The browser never sees GASPAR_BOT_URL or the bot shared secret.
 */
async function proxy(request: Request) {
  if (!isGasparEnabled()) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.split(';').map((p) => p.trim()).find((p) => p.startsWith(`${GASPAR_SESSION_COOKIE}=`))
  const value = match?.slice(GASPAR_SESSION_COOKIE.length + 1)
  if (!readGasparSession(value)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const botUrl = gasparBotUrl()
  const auth = bearerForBot()
  if (!botUrl || !auth) {
    return NextResponse.json({ error: 'bot_offline' }, { status: 503 })
  }

  const incoming = new URL(request.url)
  const target = `${botUrl}/api/offer${incoming.search}`
  const body = request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer()

  let upstream: Response
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers: {
        Authorization: auth,
        'Content-Type': request.headers.get('content-type') || 'application/json',
        Accept: request.headers.get('accept') || 'application/json',
      },
      body,
    })
  } catch (err) {
    console.error('[gaspar] webrtc proxy failed', err)
    return NextResponse.json({ error: 'bot_unreachable' }, { status: 502 })
  }

  const buf = await upstream.arrayBuffer()
  return new NextResponse(buf, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
    },
  })
}

export const POST = proxy
export const PATCH = proxy
export const GET = proxy
