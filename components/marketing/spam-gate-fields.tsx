'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { HONEYPOT_FIELD, STARTED_FIELD } from '@/lib/leads/spam-gate-constants'

const SCRIPT_ID = 'cf-turnstile-script'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

type TurnstileApi = {
  render: (el: HTMLElement, opts: { sitekey: string; appearance: 'interaction-only'; size: 'flexible' }) => string
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const honeypotStyle: CSSProperties = {
  position: 'absolute',
  left: -9999,
  width: 1,
  height: 1,
  opacity: 0,
  overflow: 'hidden',
  pointerEvents: 'none',
}

/**
 * Shared bot traps for every public lead form: an invisible honeypot, a start
 * timestamp for the minimum fill-time check, and Cloudflare Turnstile when
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. The widget stays off without that key.
 */
export function SpamGateFields() {
  const [started] = useState(() => String(Date.now()))
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  return (
    <>
      <input
        type="text"
        name={HONEYPOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={honeypotStyle}
      />
      <input type="hidden" name={STARTED_FIELD} value={started} />
      {siteKey ? <TurnstileField siteKey={siteKey} /> : null}
    </>
  )
}

function TurnstileField({ siteKey }: { siteKey: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    function renderWidget() {
      const api = window.turnstile
      const host = hostRef.current
      if (cancelled || !api || !host || widgetId.current) return
      widgetId.current = api.render(host, {
        sitekey: siteKey,
        appearance: 'interaction-only',
        size: 'flexible',
      })
    }

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (window.turnstile) {
      renderWidget()
    } else if (existing) {
      existing.addEventListener('load', renderWidget)
    } else {
      const script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src = SCRIPT_SRC
      script.async = true
      script.onload = renderWidget
      document.head.appendChild(script)
    }

    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetId.current)
        } catch {
          // Widget already gone during unmount.
        }
      }
      widgetId.current = null
    }
  }, [siteKey])

  return <div ref={hostRef} className="cf-turnstile" />
}
