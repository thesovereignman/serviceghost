'use client'

import { useEffect, useRef } from 'react'
import {
  captureFirstTouchInBrowser,
  readFirstTouchCookie,
  serializeFirstTouch,
} from '@/lib/analytics/first-touch'
import { getVisitorDistinctId, isPostHogReady, peekSessionId } from '@/lib/analytics/posthog'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'

/** Hidden PostHog + first-touch fields. Does not force client init (keeps LCP deferral). */
export function PhIdentityFields() {
  const consent = useOptionalTrackingConsent()
  const distinctRef = useRef<HTMLInputElement>(null)
  const sessionRef = useRef<HTMLInputElement>(null)
  const ftRef = useRef<HTMLInputElement>(null)
  const urlRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (consent !== 'granted') {
      for (const ref of [distinctRef, sessionRef, ftRef, urlRef]) {
        if (ref.current) ref.current.value = ''
      }
      return
    }
    const fill = () => {
      const ft = captureFirstTouchInBrowser() ?? readFirstTouchCookie()
      if (ftRef.current) ftRef.current.value = ft ? serializeFirstTouch(ft) : ''
      if (urlRef.current) urlRef.current.value = `${window.location.origin}${window.location.pathname}`
      const distinctId = getVisitorDistinctId()
      const sessionId = peekSessionId()
      if (distinctRef.current && distinctId) distinctRef.current.value = distinctId
      if (sessionRef.current && sessionId) sessionRef.current.value = sessionId
    }

    fill()
    const id = window.setInterval(() => {
      fill()
      if (isPostHogReady() && getVisitorDistinctId()) window.clearInterval(id)
    }, 400)
    return () => window.clearInterval(id)
  }, [consent])

  return (
    <>
      <input ref={distinctRef} type="hidden" name="ph_distinct_id" />
      <input ref={sessionRef} type="hidden" name="ph_session_id" />
      <input ref={ftRef} type="hidden" name="sg_ft" />
      <input ref={urlRef} type="hidden" name="ph_current_url" />
    </>
  )
}
