'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

const DUR = 432 // 07:12
const REVEAL_AT = 8

function fmt(t: number) {
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

/** Theater VSL — placeholder film; CTA reveals after REVEAL_AT seconds (Outward / VSL Page.dc.html). */
export function VslPlayer() {
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [revealed, setRevealed] = useState(false)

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
    if (typeof window !== 'undefined') {
      ;(window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer =
        (window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer || []
      ;(window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer.push({
        event: 'vsl_cta_reveal',
        method: how,
      })
    }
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
        style={{
          position: 'relative',
          aspectRatio: '16 / 9',
          background: 'oklch(18% 0.04 290)',
          border: '1.5px solid oklch(95.5% 0.018 90 / 0.25)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            opacity: 0.6,
            color: 'var(--sg-paper)',
          }}
        >
          Video placeholder · 07:12
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="sg-btn"
          style={{
            background: 'var(--sg-paper)',
            color: 'var(--sg-ink)',
            border: '1.5px solid var(--sg-paper)',
            minWidth: 120,
            padding: '14px 22px',
          }}
        >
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
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 12,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'oklch(95.5% 0.018 90 / 0.7)',
        }}
      >
        <span>
          {fmt(t)} / 07:12
        </span>
        {!revealed ? (
          <button
            type="button"
            onClick={skip}
            style={{
              background: 'none',
              border: 'none',
              color: 'inherit',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
              cursor: 'pointer',
              font: 'inherit',
              letterSpacing: 'inherit',
              textTransform: 'inherit',
              minHeight: 44,
            }}
          >
            Offer at {fmt(REVEAL_AT)} — skip ahead
          </button>
        ) : (
          <span style={{ color: 'var(--sg-paper)' }}>Offer unlocked</span>
        )}
      </div>

      {revealed ? (
        <div style={{ marginTop: 36, textAlign: 'center' }}>
          <Link
            href="/assessment"
            className="sg-btn sg-btn-primary"
            style={{ padding: '16px 28px' }}
            onClick={() => {
              if (typeof window !== 'undefined') {
                ;(window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer =
                  (window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer || []
                ;(window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer.push({
                  event: 'vsl_cta_click',
                })
              }
            }}
          >
            Get my free assessment
          </Link>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              opacity: 0.65,
              marginTop: 14,
              color: 'var(--sg-paper)',
            }}
          >
            Free · within a day · nothing to cancel
          </div>
        </div>
      ) : null}
    </div>
  )
}
