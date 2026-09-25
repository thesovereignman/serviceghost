'use client'

import { useRef } from 'react'
import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'
import { persistClientAttribution, utmQueryFromAttribution } from '@/lib/analytics/attribution-client'

export function LaunchCallEmbed() {
  const applied = useRef(false)
  const openRef = useRef<HTMLAnchorElement>(null)

  function applyAttribution(iframe: HTMLIFrameElement | null) {
    if (!iframe || applied.current) return
    applied.current = true
    const attrs = persistClientAttribution()
    const qs = utmQueryFromAttribution(attrs)
    iframe.src = launchCallEmbedUrl(LAUNCH_CALL_URL, qs)
    if (openRef.current && qs) {
      const join = LAUNCH_CALL_URL.includes('?') ? '&' : '?'
      openRef.current.href = `${LAUNCH_CALL_URL}${join}${qs}`
    }
  }

  return (
    <>
      <div className="sg-panel" style={{ minHeight: 640, overflow: 'hidden' }}>
        <iframe
          ref={applyAttribution}
          src={launchCallEmbedUrl(LAUNCH_CALL_URL)}
          title="Launch Call calendar"
          style={{ width: '100%', height: 640, border: 0 }}
          loading="lazy"
        />
      </div>
      <p style={{ marginTop: 16, fontSize: 13, color: 'var(--sg-muted)' }}>
        Calendar not loading?{' '}
        <a ref={openRef} href={LAUNCH_CALL_URL} style={{ color: 'var(--sg-madder)' }}>
          Open booking calendar
        </a>
      </p>
    </>
  )
}
