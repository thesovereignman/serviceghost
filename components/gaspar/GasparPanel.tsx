'use client'

import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import type { PipecatClient } from '@pipecat-ai/client-js'
import { captureEvent } from '@/lib/analytics/posthog'
import {
  GASPAR_DISCLOSURE,
  GASPAR_POSTHOG_EVENTS,
  GASPAR_RECORDING_LINE,
  PRIVACY_PATH,
} from '@/lib/gaspar/facts'
import { createGasparClient, startGasparSession, type GasparCard } from './connect'
import { GasparOrb } from './GasparOrb'
import styles from './gaspar.module.css'

type Line = { role: 'user' | 'bot'; text: string }

function PipecatAudio({ client }: { client: PipecatClient }) {
  const [Audio, setAudio] = useState<ComponentType | null>(null)
  const [Provider, setProvider] = useState<ComponentType<{ client: PipecatClient; children?: ReactNode }> | null>(
    null
  )

  useEffect(() => {
    let cancelled = false
    import('@pipecat-ai/client-react').then((mod) => {
      if (cancelled) return
      setAudio(() => mod.PipecatClientAudio)
      setProvider(() => mod.PipecatClientProvider)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!Audio || !Provider) return null
  return (
    <Provider client={client}>
      <Audio />
    </Provider>
  )
}

export function GasparPanel({ onClose }: { onClose: () => void }) {
  const clientRef = useRef<PipecatClient | null>(null)
  const [client, setClient] = useState<PipecatClient | null>(null)
  const [status, setStatus] = useState('Tap the mic to talk, or type below.')
  const [error, setError] = useState<string | null>(null)
  const [live, setLive] = useState(false)
  const [muted, setMuted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [cards, setCards] = useState<GasparCard[]>([])
  const [draft, setDraft] = useState('')
  const callStarted = useRef(false)

  const appendLine = useCallback((role: Line['role'], text: string, final: boolean) => {
    setLines((prev) => {
      const next = [...prev]
      const last = next[next.length - 1]
      if (last && last.role === role && !final) {
        next[next.length - 1] = { role, text }
        return next
      }
      if (last && last.role === role && final) {
        next[next.length - 1] = { role, text }
        return next
      }
      next.push({ role, text })
      return next
    })
  }, [])

  const ensureClient = useCallback(async () => {
    if (clientRef.current) return clientRef.current
    const client = await createGasparClient({
      onTranscript: (role, text, final) => appendLine(role, text, final),
      onServerCard: (card) => {
        setCards((prev) => {
          if (prev.some((c) => c.kind === card.kind && c.url === card.url)) return prev
          return [...prev, card]
        })
        if (card.kind === 'booking') {
          captureEvent(GASPAR_POSTHOG_EVENTS.bookingClicked, { surface: 'gaspar' })
        }
        if (card.kind === 'scorecard') {
          captureEvent(GASPAR_POSTHOG_EVENTS.scorecardClicked, { surface: 'gaspar' })
        }
      },
      onError: (message) => {
        setError(message)
        setStatus('Voice dropped. Type your question instead.')
      },
      onDisconnected: () => {
        setLive(false)
        if (callStarted.current) {
          captureEvent(GASPAR_POSTHOG_EVENTS.callEnd, { surface: 'gaspar' })
          callStarted.current = false
        }
      },
    })
    clientRef.current = client
    setClient(client)
    return client
  }, [appendLine])

  const endCall = useCallback(async () => {
    const client = clientRef.current
    if (client) {
      try {
        await client.disconnect()
      } catch {
        // already gone
      }
    }
    setLive(false)
    setBusy(false)
    if (callStarted.current) {
      captureEvent(GASPAR_POSTHOG_EVENTS.callEnd, { surface: 'gaspar' })
      callStarted.current = false
    }
  }, [])

  useEffect(() => {
    return () => {
      void endCall()
    }
  }, [endCall])

  const connect = useCallback(
    async (withMic: boolean) => {
      setBusy(true)
      setError(null)
      try {
        const client = await ensureClient()
        if (withMic) {
          try {
            await client.initDevices()
          } catch {
            setError('Microphone blocked. You can still type.')
            setStatus('Type your question — I can still hear you that way.')
          }
        }
        await startGasparSession(client, window.location.href)
        setLive(true)
        setStatus(withMic ? 'Listening. Interrupt me any time.' : 'Connected. Type whenever you like.')
        if (!callStarted.current) {
          captureEvent(GASPAR_POSTHOG_EVENTS.callStart, { surface: 'gaspar', mic: withMic })
          callStarted.current = true
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not start Gaspar'
        setError(message)
        setStatus('Voice is unavailable right now. Type if you want, or book a call.')
      } finally {
        setBusy(false)
      }
    },
    [ensureClient]
  )

  const toggleMute = useCallback(() => {
    const client = clientRef.current
    if (!client || !live) return
    const next = !muted
    client.enableMic(!next)
    setMuted(next)
  }, [live, muted])

  const sendText = useCallback(async () => {
    const text = draft.trim()
    if (!text) return
    setDraft('')
    appendLine('user', text, true)
    try {
      const client = await ensureClient()
      if (!live) {
        await connect(false)
      }
      await client.sendText(text, { run_immediately: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send')
    }
  }, [appendLine, connect, draft, ensureClient, live])

  return (
    <div className={styles.panel} role="dialog" aria-label="Talk to Gaspar">
      {client ? <PipecatAudio client={client} /> : null}
      <div className={styles.header}>
        <GasparOrb />
        <div className={styles.headerText}>
          <div className={styles.headerName}>Gaspar</div>
          <div className={styles.online}>{live ? 'Live · AI' : 'Ready · AI'}</div>
        </div>
        {live ? (
          <button type="button" className={styles.iconBtn} onClick={() => void endCall()} aria-label="End call">
            ×
          </button>
        ) : null}
        <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Close Gaspar">
          −
        </button>
      </div>
      <div className={styles.body}>
        <p className={styles.disclosure}>{GASPAR_DISCLOSURE}</p>
        <div className={styles.transcript} aria-live="polite">
          {lines.map((line, i) => (
            <div
              key={`${line.role}-${i}`}
              className={`${styles.bubble} ${line.role === 'user' ? styles.bubbleUser : ''}`}
            >
              {line.text}
            </div>
          ))}
        </div>
        {cards.map((card) => (
          <div key={card.url} className={styles.card}>
            <div className={styles.cardTitle}>{card.label}</div>
            <a
              className="sg-btn sg-btn-primary"
              href={card.url}
              onClick={() => {
                if (card.kind === 'booking') {
                  captureEvent(GASPAR_POSTHOG_EVENTS.bookingClicked, { surface: 'gaspar_card' })
                }
              }}
            >
              Open
            </a>
          </div>
        ))}
        <p className={styles.status}>{status}</p>
        {error ? <p className={styles.error}>{error}</p> : null}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.mic} ${live ? styles.micLive : ''}`}
          disabled={busy}
          onClick={() => {
            if (!live) void connect(true)
            else toggleMute()
          }}
        >
          {!live ? 'Talk' : muted ? 'Unmute' : 'Mute'}
        </button>
        {live ? (
          <button type="button" className="sg-btn sg-btn-ghost" onClick={() => void endCall()}>
            End
          </button>
        ) : null}
      </div>
      <form
        className={styles.composer}
        onSubmit={(e) => {
          e.preventDefault()
          void sendText()
        }}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Or type a question…"
          aria-label="Type a question to Gaspar"
          autoComplete="off"
        />
        <button type="submit">Send</button>
      </form>
      <p className={styles.fine}>
        {GASPAR_RECORDING_LINE}{' '}
        <a href={PRIVACY_PATH}>Privacy</a>
      </p>
    </div>
  )
}
