'use client'

import { useRef, useState, type FormEvent } from 'react'
import { captureEvent } from '@/lib/analytics/posthog'
import { EVENT } from '@/lib/analytics/events'

/**
 * Hero URL-only box. Saves nothing. Redirects to `/assessment/start?website=`
 * and fires PostHog `assessment_url_entered`.
 */
export function HeroScanForm() {
  const [clientErr, setClientErr] = useState('')
  const [pending, setPending] = useState(false)
  const started = useRef(false)

  function onStarted() {
    if (started.current) return
    started.current = true
    captureEvent(EVENT.assessment_started, { surface: 'hero' })
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setClientErr('')
    const fd = new FormData(e.currentTarget)
    const raw = String(fd.get('website') || '')
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
    if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(raw) || raw.includes('..')) {
      setClientErr(
        "That doesn't look like a full business address — include the domain, e.g. marinosplumbing.com"
      )
      return
    }
    setPending(true)
    captureEvent(EVENT.assessment_url_entered, { surface: 'hero' })
    const params = new URLSearchParams({ website: raw, surface: 'hero' })
    // Full navigation unloads already loaded trackers before the prefill URL.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/assessment/start?${params.toString()}`)
  }

  return (
    <>
      <form onSubmit={onSubmit} noValidate className="hero-scan">
        <label className="fl" style={{ flex: '1 1 260px', minWidth: 0 }}>
          <span className="cap" style={{ display: 'block', marginBottom: 6 }}>
            Your business website
          </span>
          <input
            name="website"
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="marinosplumbing.com"
            className="input"
            required
            onFocus={onStarted}
            aria-label="Your business website"
          />
        </label>
        <button type="submit" disabled={pending} className="btn btn-l btn-primary" style={{ marginTop: 12 }}>
          {pending ? 'Opening…' : 'Scan my business'}
        </button>
      </form>
      {clientErr ? (
        <p role="alert" className="field-err" style={{ marginTop: 12 }}>
          {clientErr}
        </p>
      ) : (
        <p className="cap" style={{ marginTop: 14 }}>
          Free Job Leak Scorecard. Send your website and get your Job Leak Score and top 3 leaks — in 24
          to 48 hours. Then fix them with Jason in a free 15-minute call.
        </p>
      )}
    </>
  )
}
