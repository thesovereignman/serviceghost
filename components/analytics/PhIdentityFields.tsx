'use client'

import { useEffect, useRef } from 'react'
import {
  captureFirstTouchInBrowser,
  readFirstTouchCookie,
  serializeFirstTouch,
  parseClientReferenceId,
} from '@/lib/analytics/first-touch'
import { getVisitorDistinctId, isPostHogReady, peekSessionId, readSessionAttribution } from '@/lib/analytics/posthog'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'

/** Hidden PostHog + first-touch fields. Does not force client init (keeps LCP deferral). */
export function PhIdentityFields() {
  const consent = useOptionalTrackingConsent()
  const distinctRef = useRef<HTMLInputElement>(null)
  const sessionRef = useRef<HTMLInputElement>(null)
  const sessionTouchRef = useRef<HTMLInputElement>(null)
  const ftRef = useRef<HTMLInputElement>(null)
  const urlRef = useRef<HTMLInputElement>(null)
  const clientReferenceRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (consent !== 'granted') {
      for (const ref of [distinctRef, sessionRef, sessionTouchRef, ftRef, urlRef, clientReferenceRef]) {
        if (ref.current) ref.current.value = ''
      }
      return
    }
    const fill = () => {
      const ft = captureFirstTouchInBrowser() ?? readFirstTouchCookie()
      if (ftRef.current) ftRef.current.value = ft ? serializeFirstTouch(ft) : ''
      if (urlRef.current) urlRef.current.value = `${window.location.origin}${window.location.pathname}`
      if (clientReferenceRef.current) {
        // Current referral wins over an older Service Ghost first-touch cookie.
        clientReferenceRef.current.value = parseClientReferenceId(
          new URLSearchParams(window.location.search).get('client_reference_id')
        ) ?? ft?.client_reference_id ?? ''
      }
      const distinctId = getVisitorDistinctId()
      const sessionId = peekSessionId()
      if (distinctRef.current) distinctRef.current.value = distinctId
      if (sessionRef.current) sessionRef.current.value = sessionId ?? ''
      const sessionTouch = sessionId ? readSessionAttribution() : null
      if (sessionTouchRef.current) sessionTouchRef.current.value = sessionTouch ? serializeFirstTouch(sessionTouch) : ''
    }

    fill()
    const form = distinctRef.current?.form
    form?.addEventListener('submit', fill, true)
    const id = window.setInterval(() => {
      fill()
      if (isPostHogReady() && getVisitorDistinctId()) window.clearInterval(id)
    }, 400)
    return () => {
      form?.removeEventListener('submit', fill, true)
      window.clearInterval(id)
    }
  }, [consent])

  return (
    <>
      <input ref={distinctRef} type="hidden" name="ph_distinct_id" />
      <input ref={sessionRef} type="hidden" name="ph_session_id" />
      <input ref={sessionTouchRef} type="hidden" name="ph_session_campaign" />
      <input ref={ftRef} type="hidden" name="sg_ft" />
      <input ref={urlRef} type="hidden" name="ph_current_url" />
      <input ref={clientReferenceRef} type="hidden" name="client_reference_id" />
    </>
  )
}
