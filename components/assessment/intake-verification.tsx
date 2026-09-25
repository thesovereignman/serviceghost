'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string; action: 'assessment'; theme: 'light'; size: 'flexible'; 'response-field': false
    callback: (token: string) => void
    'error-callback': () => void
    'expired-callback': () => void
    'timeout-callback': () => void
  }) => string | undefined
  reset: (id: string) => void
  remove: (id: string) => void
}

function turnstile() { return (window as Window & { turnstile?: TurnstileApi }).turnstile }

/** Tokens stay in the hidden form field, never analytics or logs. */
export function IntakeVerification({ resetAfterError }: { resetAfterError?: object | null }) {
  const sitekey = process.env.NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY
  const container = useRef<HTMLDivElement>(null)
  const response = useRef<HTMLInputElement>(null)
  const widgetId = useRef<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const api = turnstile()
    if (!sitekey || !loaded || !api) return
    let active = true
    // Render directly. next/script injects api.js as an async script, and
    // Cloudflare's turnstile.ready() throws on an async script ("Remove
    // async/defer … before using turnstile.ready()"). The throw escaped this
    // effect and replaced / and /assessment with the root error page. onReady
    // (which sets `loaded`) only fires after api.js has loaded, so the API is
    // ready here.
    if (!container.current || widgetId.current !== null) return
    const clear = () => { if (response.current) response.current.value = '' }
    try {
      widgetId.current = api.render(container.current, {
        sitekey, action: 'assessment', theme: 'light', size: 'flexible', 'response-field': false,
        callback: (token) => { if (active && response.current) { response.current.value = token; setFailed(false) } },
        'error-callback': () => { clear(); if (active) setFailed(true) },
        'expired-callback': clear,
        'timeout-callback': clear,
      }) ?? null
    } catch {
      // A widget failure must never take the page down; the form shows the
      // retry message and the server still rejects a missing token.
      queueMicrotask(() => { if (active) setFailed(true) })
    }
    return () => {
      active = false
      if (widgetId.current !== null) api.remove(widgetId.current)
      widgetId.current = null
    }
  }, [loaded, sitekey])

  useEffect(() => {
    if (!resetAfterError) return
    if (response.current) response.current.value = ''
    if (widgetId.current !== null) turnstile()?.reset(widgetId.current)
  }, [resetAfterError])

  if (!sitekey) return null
  return <div className="ph-no-capture" style={{ margin: '18px 0' }}>
    <Script id="assessment-turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setLoaded(true)} onError={() => setFailed(true)} />
    <input ref={response} type="hidden" name="cf-turnstile-response" defaultValue="" className="ph-no-capture" />
    <div ref={container} />
    {failed && <p role="alert" style={{ color: 'var(--sg-madder)', fontSize: 13, lineHeight: 1.6 }}>Verification could not finish. Allow the verification check to load, or refresh this page and try again.</p>}
  </div>
}
