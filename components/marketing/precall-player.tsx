'use client'

import { useState } from 'react'
import { captureEvent } from '@/lib/analytics/posthog'
import type { PrecallEmbed } from '@/lib/marketing/precall-vsl'

const frameStyle = {
  width: '100%',
  aspectRatio: '16 / 9' as const,
  border: '1.5px solid var(--sg-ink)',
  background: 'var(--sg-ink)',
  display: 'block' as const,
}

export function PrecallPlayer({ embed }: { embed: PrecallEmbed }) {
  const [started, setStarted] = useState(false)

  const start = () => {
    if (started) return
    setStarted(true)
    captureEvent('precall_vsl_play', { page: 'before-the-call' })
  }

  if (embed.kind === 'none') {
    return (
      <div
        style={{
          ...frameStyle,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: 24,
          color: 'var(--sg-paper)',
          textAlign: 'center',
          minHeight: 220,
        }}
      >
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            opacity: 0.7,
          }}
        >
          ~3 and a half minutes
        </div>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, maxWidth: '28ch' }}>
          Video goes here after Jason films. The letter is written on this page — read it before we talk.
        </p>
      </div>
    )
  }

  if (embed.kind === 'file') {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        onPlay={start}
        style={frameStyle}
      >
        <source src={embed.src} />
        Your browser cannot play this video.
      </video>
    )
  }

  const src =
    embed.kind === 'youtube'
      ? `https://www.youtube-nocookie.com/embed/${embed.id}?rel=0&modestbranding=1${started ? '&autoplay=1' : ''}`
      : `https://player.vimeo.com/video/${embed.id}${started ? '?autoplay=1' : ''}`

  return (
    <div style={{ position: 'relative' }}>
      <iframe
        title="Before we talk — Jason, Service Ghost"
        src={src}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={frameStyle}
      />
      {!started ? (
        <button
          type="button"
          onClick={start}
          aria-label="Play letter"
          style={{
            position: 'absolute',
            inset: 0,
            border: 0,
            cursor: 'pointer',
            background: 'oklch(22% 0.045 290 / 0.45)',
            color: 'var(--sg-paper)',
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 13,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            minHeight: 44,
          }}
        >
          Play letter · 3:30
        </button>
      ) : null}
    </div>
  )
}
