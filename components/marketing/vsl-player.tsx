'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import Link from 'next/link'
import { captureEvent } from '@/lib/analytics/posthog'

const DUR = 432
const REVEAL_AT = 8

function fmt(t: number) {
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/** Theater VSL — placeholder film; CTA reveals after REVEAL_AT seconds. */
export function VslPlayer() {
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const played = useRef(false)

  useEffect(() => {
    try {
      if (localStorage.getItem('sg_vsl_revealed') === '1') setRevealed(true)
      const saved = parseInt(localStorage.getItem('sg_vsl_t') || '0', 10)
      if (saved > 0) setT(Math.min(DUR, saved))
    } catch {
      /* ignore */
    }
  }, [])

  const persistReveal = useCallback((how: string) => {
    try {
      localStorage.setItem('sg_vsl_revealed', '1')
    } catch {
      /* ignore */
    }
    captureEvent('vsl_cta_reveal', { method: how, page: 'vsl' })
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setT((prev) => {
        const next = Math.min(DUR, prev + 1)
        try {
          localStorage.setItem('sg_vsl_t', String(next))
        } catch {
          /* ignore */
        }
        if (!revealed && next >= REVEAL_AT) {
          setRevealed(true)
          persistReveal('timer')
        }
        if (next >= DUR) setPlaying(false)
        return next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [playing, revealed, persistReveal])

  const togglePlay = () => {
    setPlaying((p) => {
      const next = !p
      if (next && !played.current) {
        played.current = true
        captureEvent('vsl_play', { page: 'vsl' })
      }
      return next
    })
  }

  const skip = () => {
    if (!revealed) {
      setRevealed(true)
      persistReveal('skip')
    }
  }

  const prog = Math.min(100, (t / DUR) * 100)

  return (
    <div style={{ maxWidth: 840, margin: '0 auto' }}>
      <div
        className="ph r169"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          background: 'var(--sg-ink)',
        }}
      >
        <div className="eyebrow" style={{ color: 'var(--sg-on-ink-2)' }}>
          Video placeholder · 07:12
        </div>
        <button type="button" onClick={togglePlay} className="btn btn-m btn-primary">
          {playing ? 'Pause' : 'Play'}
        </button>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: 'oklch(95.5% 0.018 90 / 0.15)',
          }}
        >
          <div style={{ width: `${prog}%`, height: '100%', background: 'var(--sg-madder)' }} />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 12,
          marginTop: 14,
        }}
        className="cap"
      >
        <span>
          {fmt(t)} / 07:12
        </span>
        {!revealed ? (
          <button
            type="button"
            onClick={skip}
            className="btn-text"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              font: 'inherit',
              minHeight: 44,
            }}
          >
            Offer at {fmt(REVEAL_AT)}. Skip ahead
          </button>
        ) : (
          <span>Offer unlocked</span>
        )}
      </div>

      {revealed ? (
        <div style={{ marginTop: 36, textAlign: 'center' }}>
          <Link
            href="/assessment"
            className="btn btn-l btn-primary"
            onClick={() => captureEvent('vsl_cta_click', { page: 'vsl' })}
          >
            Get my Job Leak Score
          </Link>
          <p className="cap" style={{ marginTop: 14 }}>
            Free. 24 to 48 hours. Nothing to cancel.
          </p>
        </div>
      ) : null}
    </div>
  )
}
