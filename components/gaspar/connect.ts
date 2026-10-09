import type { PipecatClient } from '@pipecat-ai/client-js'
import { gasparBookUrl } from '@/lib/gaspar/booking'
import { SCORECARD_PATH } from '@/lib/gaspar/facts'

export type GasparCard = {
  kind: 'booking' | 'scorecard'
  url: string
  label: string
}

export type GasparConnectHandlers = {
  onTranscript: (role: 'user' | 'bot', text: string, final: boolean) => void
  onServerCard: (card: GasparCard) => void
  onError: (message: string) => void
  onDisconnected: () => void
}

function asRecord(data: unknown): Record<string, unknown> {
  return data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
}

function cardFromServerMessage(data: unknown): GasparCard | null {
  const rec = asRecord(data)
  const inner = asRecord(rec.data)
  const type = String(rec.type ?? inner.type ?? '')
  const url = String(rec.url ?? inner.url ?? '')
  if (type === 'open_booking' || type === 'gaspar-open-booking') {
    return {
      kind: 'booking',
      url: url || gasparBookUrl(),
      label: String(rec.label ?? inner.label ?? 'Fix My Leaks with Jason — 15 min'),
    }
  }
  if (type === 'show_scorecard' || type === 'gaspar-show-scorecard') {
    return {
      kind: 'scorecard',
      url: url || SCORECARD_PATH,
      label: String(rec.label ?? inner.label ?? 'Free Job Leak Score'),
    }
  }
  return null
}

export async function createGasparClient(handlers: GasparConnectHandlers): Promise<PipecatClient> {
  const [{ PipecatClient }, { SmallWebRTCTransport }] = await Promise.all([
    import('@pipecat-ai/client-js'),
    import('@pipecat-ai/small-webrtc-transport'),
  ])

  const client = new PipecatClient({
    transport: new SmallWebRTCTransport({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    }),
    enableCam: false,
    enableMic: true,
    callbacks: {
      onUserTranscript: (data) => {
        if (data?.text) handlers.onTranscript('user', data.text, Boolean(data.final))
      },
      onBotTranscript: (data) => {
        if (data?.text) handlers.onTranscript('bot', data.text, true)
      },
      onServerMessage: (data) => {
        const card = cardFromServerMessage(data)
        if (card) handlers.onServerCard(card)
      },
      onDisconnected: () => handlers.onDisconnected(),
      onError: (msg) => {
        const payload = msg.data as { message?: string } | string | undefined
        const text =
          typeof payload === 'string'
            ? payload
            : payload?.message || msg.type || 'Voice session error'
        handlers.onError(text)
      },
    },
  })

  return client
}

export async function startGasparSession(
  client: PipecatClient,
  sourcePage: string
): Promise<void> {
  await client.startBotAndConnect({
    endpoint: '/api/gaspar/session',
    requestData: { sourcePage, transport: 'webrtc', enableDefaultIceServers: true },
  })
  try {
    client.sendClientMessage('session_context', { sourcePage })
  } catch {
    // RTVI client messages are best-effort; lead capture still works without them.
  }
}
