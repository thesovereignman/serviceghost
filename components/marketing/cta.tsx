'use client'

import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import { captureEvent } from '@/lib/analytics/posthog'
import { getClientAttribution } from '@/lib/analytics/attribution-client'
import { DEFAULT_OFFER_PROPS, FUNNEL_EVENTS } from '@/lib/analytics/funnel'
import { CTA as CtaCopy, ROUTES } from '@/lib/commerce/offer'

// Re-export CTA copy through this module? No - I imported DEFAULT_OFFER_PROPS from funnel
// but CTA is from offer. I accidentally imported CTA from funnel which doesn't export CTA.
// Fix: only import from funnel events.

type LinkProps = {
  location: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

function funnelProps(location: string) {
  const attrs = getClientAttribution()
  return {
    ...DEFAULT_OFFER_PROPS,
    cta_location: location,
    landing_page: typeof window !== 'undefined' ? window.location.pathname : undefined,
    trade: attrs.trade,
    geo: attrs.geo,
    problem: attrs.problem,
    campaign: attrs.latest_touch_campaign || attrs.first_touch_campaign,
    lead_source: attrs.latest_touch_source || attrs.first_touch_source,
  }
}

export function LaunchCallLink({
  location,
  className = 'sg-btn sg-btn-primary',
  style,
  children = CtaCopy.primary.label,
}: LinkProps) {
  return (
    <Link
      href={CtaCopy.primary.href}
      className={className}
      style={style}
      onClick={() => captureEvent(FUNNEL_EVENTS.launch_call_cta_clicked, funnelProps(location))}
    >
      {children}
    </Link>
  )
}

export function ScorecardLink({
  location,
  className = 'sg-btn sg-btn-ghost',
  style,
  children = CtaCopy.secondary.label,
}: LinkProps) {
  return (
    <Link
      href={ROUTES.scorecard}
      className={className}
      style={style}
      onClick={() =>
        captureEvent('scorecard_cta_clicked', {
          ...funnelProps(location),
          offer: 'business-leak-scorecard',
          price: 0,
        })
      }
    >
      {children}
    </Link>
  )
}

export function CtaPair({
  location,
  primaryStyle,
  secondaryStyle,
}: {
  location: string
  primaryStyle?: CSSProperties
  secondaryStyle?: CSSProperties
}) {
  const pad = { padding: '16px 24px' } as const
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <LaunchCallLink location={location} style={{ ...pad, ...primaryStyle }} />
      <ScorecardLink location={location} style={{ ...pad, ...secondaryStyle }} />
    </div>
  )
}
