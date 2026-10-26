'use client'

import { useEffect } from 'react'

/**
 * Break out of the GHL frame so the visitor sees the full thank-you page.
 * This public URL can be loaded directly; it is not a booked-call event.
 */
export function LaunchCallBooked() {
  useEffect(() => {
    try {
      if (window.self !== window.top && window.top) {
        window.top.location.replace(`/book/confirmed${window.location.search}`)
        return
      }
    } catch {
      // Cross-origin parent; leave the page in its current frame.
    }
  }, [])

  return null
}
