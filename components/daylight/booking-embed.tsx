'use client'

import { useEffect, useState } from 'react'
import { launchCallEmbedUrlWithPrefill, type BookingPrefill } from '@/lib/marketing/booking'
import { GROWTHOS_WIDGET_URL, widgetWithContext } from '@/lib/analytics/booking/calendar'
import { captureFirstTouchInBrowser, readFirstTouchCookie } from '@/lib/analytics/first-touch'
import { browserOptionalTrackingConsent } from '@/lib/analytics/consent'
import { isSafePublicTrackingUrl } from '@/lib/analytics/internal'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'

const FRAME_HEIGHT = 'var(--booking-h, 640px)'

function CalendarFrame({ src }: { src: string }) {
  return (
    <iframe
      src={src}
      title="Fix My Leaks calendar"
      className="booking-frame"
      style={{
        display: 'block',
        width: '100%',
        height: FRAME_HEIGHT,
        border: 0,
        borderRadius: 12,
        background: 'var(--sg-card)',
      }}
      referrerPolicy="no-referrer"
      loading="lazy"
    />
  )
}

// This local check only chooses whether to show the calendar button. Reading or
// recording the first-touch cookie and requesting a reference require consent.
function hasCampaignOrReferrer() {
  const { pathname, search, hostname } = window.location
  if (!isSafePublicTrackingUrl(pathname, search, hostname)) return false
  const query = new URLSearchParams(search)
  if (query.has('utm_source') || query.has('gclid')) return true
  try {
    const referrer = new URL(document.referrer)
    return (
      ['http:', 'https:'].includes(referrer.protocol) &&
      !/(?:^|\.)serviceghost\.(ai|co)$/.test(referrer.hostname)
    )
  } catch {
    return false
  }
}

export function BookingEmbed({ prefill = {} }: { prefill?: BookingPrefill }) {
  const base = launchCallEmbedUrlWithPrefill(prefill)
  const consent = useOptionalTrackingConsent()
  const [src, setSrc] = useState<string | null>(null)
  const offerUntracked = !src && consent === null && hasCampaignOrReferrer()

  useEffect(() => {
    if (src || consent === 'unread' || offerUntracked) return
    const controller = new AbortController()
    let deadline: ReturnType<typeof setTimeout> | undefined

    // Mount just once. A new src would discard the visitor's selected time.
    function show(url = base) {
      if (controller.signal.aborted) return
      controller.abort()
      clearTimeout(deadline)
      setSrc((current) => current ?? url)
    }
    async function initialize() {
      try {
        const url = new URL(base)
        if (
          browserOptionalTrackingConsent() !== 'granted' ||
          url.origin + url.pathname !== GROWTHOS_WIDGET_URL ||
          !(captureFirstTouchInBrowser() ?? readFirstTouchCookie())
        )
          return show()
        deadline = setTimeout(() => show(), 1500)
        const res = await fetch('/api/campaign-tracking/booking-context', {
          method: 'POST',
          signal: controller.signal,
          referrerPolicy: 'no-referrer',
        })
        const ctx = res.status === 200 ? await res.json() : null
        if (
          ctx &&
          /^sgb_[a-f0-9-]{36}$/.test(ctx.reference) &&
          browserOptionalTrackingConsent() === 'granted'
        ) {
          return show(widgetWithContext(url, ctx))
        }
      } catch {
        // Optional attribution must never prevent a booking.
      }
      show()
    }
    void initialize()
    return () => {
      controller.abort()
      clearTimeout(deadline)
    }
  }, [base, src, consent, offerUntracked])

  return (
    <div style={{ minHeight: FRAME_HEIGHT }}>
      {offerUntracked && (
        <button
          type="button"
          className="btn btn-l btn-primary"
          onClick={() => setSrc((current) => current ?? base)}
        >
          Choose a time
        </button>
      )}
      {src && <CalendarFrame src={src} />}
      <noscript>
        <CalendarFrame src={base} />
      </noscript>
    </div>
  )
}
