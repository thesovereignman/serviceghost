'use client'

import { useEffect, useRef } from 'react'
import {
  captureFirstTouchInBrowser,
  readFirstTouchCookie,
  serializeFirstTouch,
} from '@/lib/analytics/first-touch'
import { getVisitorDistinctId, isPostHogReady, peekSessionId } from '@/lib/analytics/posthog'

/** Hidden PostHog + first-touch fields. Does not force client init (keeps LCP deferral). */
export function PhIdentityFields() {
  const distinctRef = useRef<HTMLInputElement>(null)
  const sessionRef = useRef<HTMLInputElement>(null)
  const ftRef = useRef<HTMLInputElement>(null)
  const urlRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const fill = () => {
      const ft = captureFirstTouchInBrowser() ?? readFirstTouchCookie()
      if (ftRef.current) ftRef.current.value = ft ? serializeFirstTouch(ft) : ''
      if (urlRef.current) urlRef.current.value = window.location.href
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
  }, [])

  return (
    <>
      <input ref={distinctRef} type="hidden" name="ph_distinct_id" />
      <input ref={sessionRef} type="hidden" name="ph_session_id" />
      <input ref={ftRef} type="hidden" name="sg_ft" />
      <input ref={urlRef} type="hidden" name="ph_current_url" />
    </>
  )
}
