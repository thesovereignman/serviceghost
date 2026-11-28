'use client'

import { useEffect, useRef, useState } from 'react'
import { launchCallEmbedUrlWithPrefill, type BookingPrefill } from '@/lib/marketing/booking'
import { GROWTHOS_WIDGET_URL } from '@/lib/analytics/booking/calendar'
import { captureFirstTouchInBrowser, readFirstTouchCookie } from '@/lib/analytics/first-touch'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'

export function BookingEmbed({ prefill = {} }: { prefill?: BookingPrefill }) {
  const base = launchCallEmbedUrlWithPrefill(prefill)
  const frame = useRef<HTMLIFrameElement>(null)
  const consent = useOptionalTrackingConsent()
  const [tagged, setTagged] = useState<{ base: string; src: string } | null>(null)
  useEffect(() => {
    const url = new URL(base)
    if (
      consent !== 'granted' ||
      url.origin + url.pathname !== GROWTHOS_WIDGET_URL ||
      !(captureFirstTouchInBrowser() ?? readFirstTouchCookie())
    )
      return
    const controller = new AbortController()
    ;(async () => {
      const res = await fetch('/api/campaign-tracking/booking-context', {
        method: 'POST',
        signal: controller.signal,
      })
      if (res.status !== 200) return
      const ctx = await res.json()
      // An in-progress booking takes priority over adding optional attribution.
      if (
        !/^sgb_[a-f0-9-]{36}$/.test(ctx.reference) ||
        document.activeElement === frame.current ||
        controller.signal.aborted
      )
        return
      url.searchParams.set('utm_content', ctx.reference)
      url.searchParams.set('utm_source', ctx.source)
      if (ctx.medium) url.searchParams.set('utm_medium', ctx.medium)
      if (ctx.campaign) url.searchParams.set('utm_campaign', ctx.campaign)
      setTagged({ base, src: url.toString() })
    })().catch(() => {})
    return () => controller.abort()
  }, [base, consent])
  const src = consent === 'granted' && tagged?.base === base ? tagged.src : base
  return (
    <div>
      <iframe
        ref={frame}
        src={src}
        title="Fix My Leaks calendar"
        className="booking-frame"
        style={{
          display: 'block',
          width: '100%',
          height: 'var(--booking-h, 640px)',
          border: 0,
          borderRadius: 12,
          background: 'var(--sg-card)',
        }}
        loading="lazy"
      />
    </div>
  )
}
