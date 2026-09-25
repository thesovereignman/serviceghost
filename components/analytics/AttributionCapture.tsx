'use client'

import { useEffect } from 'react'
import { persistClientAttribution } from '@/lib/analytics/attribution-client'

/** Capture UTMs + visitor/session ids once per page load. */
export function AttributionCapture() {
  useEffect(() => {
    persistClientAttribution()
  }, [])
  return null
}
