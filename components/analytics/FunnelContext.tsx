'use client'

import { useEffect } from 'react'
import { setFunnelContext } from '@/lib/analytics/attribution-client'
import { captureEvent } from '@/lib/analytics/posthog'
import { FUNNEL_EVENTS } from '@/lib/analytics/funnel'

export function FunnelContext({
  trade,
  geo,
  problem,
  scorecardVariant,
  viewEvent,
}: {
  trade?: string
  geo?: string
  problem?: string
  scorecardVariant?: string
  viewEvent?: string
}) {
  useEffect(() => {
    setFunnelContext({
      trade,
      geo,
      problem,
      scorecard_variant: scorecardVariant,
    })
    if (viewEvent) {
      captureEvent(viewEvent, {
        trade,
        geo,
        problem,
        landing_page: typeof window !== 'undefined' ? window.location.pathname : undefined,
        scorecard_variant: scorecardVariant,
      })
    }
  }, [trade, geo, problem, scorecardVariant, viewEvent])
  return null
}

export function ScorecardViewed({ variant }: { variant: string }) {
  return (
    <FunnelContext
      scorecardVariant={variant}
      viewEvent={FUNNEL_EVENTS.scorecard_viewed}
    />
  )
}
