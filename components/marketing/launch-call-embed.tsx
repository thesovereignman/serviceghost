'use client'

import { useSyncExternalStore } from 'react'
import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'
import { persistClientAttribution, utmQueryFromAttribution } from '@/lib/analytics/attribution-client'

type Links = { embed: string; open: string }

// Computed once per page load in the browser. The server renders a
// placeholder and the iframe is created once with its final src, so the GHL
// widget never loads twice (it used to load bare, then again with the query).
let clientLinks: Links | undefined
function browserLinks(): Links {
  if (!clientLinks) {
    const qs = utmQueryFromAttribution(persistClientAttribution())
    const join = LAUNCH_CALL_URL.includes('?') ? '&' : '?'
    clientLinks = { embed: launchCallEmbedUrl(LAUNCH_CALL_URL, qs), open: qs ? `${LAUNCH_CALL_URL}${join}${qs}` : LAUNCH_CALL_URL }
  }
  return clientLinks
}
const subscribe = () => () => {}
const serverLinks = () => null

export function LaunchCallEmbed() {
  const links = useSyncExternalStore(subscribe, browserLinks, serverLinks)

  return (
    <>
      <div className="sg-panel" style={{ minHeight: 640, overflow: 'hidden' }}>
        {links ? (
          <iframe
            src={links.embed}
            title="Launch Call calendar"
            style={{ width: '100%', height: 640, border: 0 }}
            loading="lazy"
          />
        ) : (
          <div style={{ height: 640, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sg-muted)', fontSize: 13 }}>
            Loading calendar…
          </div>
        )}
      </div>
      <p style={{ marginTop: 16, fontSize: 13, color: 'var(--sg-muted)' }}>
        Calendar not loading?{' '}
        <a href={links?.open ?? LAUNCH_CALL_URL} style={{ color: 'var(--sg-madder)' }}>
          Open booking calendar
        </a>
      </p>
    </>
  )
}
