'use client'

import type { CSSProperties } from 'react'
import { TrackedLink } from '@/components/analytics/TrackedLink'

const CTA_TEXT = 'Fix My Leaks with Jason'

/** Primary public CTA — free 15-minute call. Subline sits under the button. */
export function FixLeaksCta({
  href = '/book',
  className = 'sg-btn sg-btn-primary',
  style,
  align = 'start',
  ctaId = 'fix_my_leaks',
}: {
  href?: string
  className?: string
  style?: CSSProperties
  align?: 'start' | 'center' | 'end'
  ctaId?: string
}) {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : align === 'end' ? 'flex-end' : 'flex-start',
        gap: 6,
      }}
    >
      <TrackedLink href={href} ctaId={ctaId} ctaText={CTA_TEXT} className={className} style={style}>
        {CTA_TEXT}
      </TrackedLink>
      <span
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 11,
          letterSpacing: '0.04em',
          color: 'var(--sg-muted)',
        }}
      >
        15 minutes, no obligation
      </span>
    </div>
  )
}
