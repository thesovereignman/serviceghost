'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'
import { isSafePublicTrackingUrl } from '@/lib/analytics/internal'
import { browserOptionalTrackingConsent } from '@/lib/analytics/consent'
import { SERVICE_GHOST_META_DATASET_ID } from '@/lib/analytics/meta-config'

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue?: unknown[][]
  loaded?: boolean
  version?: string
}

declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

const PUBLIC_PIXEL_ID = process.env.NEXT_PUBLIC_SG_META_PIXEL_ID
const META_ENABLED = process.env.NEXT_PUBLIC_SG_META_ENABLED === 'true'
let initializedPixelId: string | null = null

export function metaPageViewTransition(lastPage: string | null, page: string | null, allowed: boolean) {
  if (!allowed || !page) return { nextPage: null, track: false }
  return { nextPage: page, track: lastPage !== page }
}

/** Never pass form, booking, report, or payment identifiers in a browser PageView URL. */
export function isSafeMetaPage(pathname: string, search: string, hostname: string): boolean {
  if (hostname !== 'serviceghost.ai' && hostname !== 'www.serviceghost.ai') return false
  return isSafePublicTrackingUrl(pathname, search, hostname)
}

function ensureMetaPixel(pixelId: string): void {
  if (initializedPixelId === pixelId) return
  if (!window.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue?.push(args)
    }) as Fbq
    fbq.queue = []
    fbq.loaded = true
    fbq.version = '2.0'
    window.fbq = window._fbq = fbq
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }
  // Meta's automatic event detection could treat a form click as a Lead.
  window.fbq?.('set', 'autoConfig', false, pixelId)
  window.fbq?.('init', pixelId)
  initializedPixelId = pixelId
}

/** The UUID is returned by a Server Action only after its DB insert succeeds. */
export function trackConfirmedMetaBrowserEvent(eventName: 'Lead' | 'Contact', sourceId: string): boolean {
  if (!META_ENABLED || PUBLIC_PIXEL_ID !== SERVICE_GHOST_META_DATASET_ID) return false
  if (typeof window === 'undefined' || !/^[0-9a-f-]{36}$/i.test(sourceId)) return false
  if (browserOptionalTrackingConsent() !== 'granted') return false
  // A form page may have prefill query parameters. Strip them before Meta reads
  // the current URL; the subsequent booking navigation carries its own prefill.
  try {
    if (window.location.search) window.history.replaceState(window.history.state, '', window.location.pathname)
  } catch {
    return false
  }
  if (!isSafeMetaPage(window.location.pathname, '', window.location.hostname)) return false
  ensureMetaPixel(PUBLIC_PIXEL_ID)
  window.fbq?.('trackSingle', PUBLIC_PIXEL_ID, eventName, {}, {
    eventID: `sg-${eventName.toLowerCase()}-${sourceId}`,
  })
  return true
}

/** Give queued Pixel calls a chance to reach the loaded library before redirect. */
export function waitForMetaBrowserDispatch(timeoutMs = 1800): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  return new Promise((resolve) => {
    const start = Date.now()
    const poll = () => {
      if (typeof window.fbq?.callMethod === 'function') {
        window.setTimeout(() => resolve(true), 350)
      } else if (Date.now() - start >= timeoutMs) {
        resolve(false)
      } else {
        window.setTimeout(poll, 50)
      }
    }
    poll()
  })
}

/** Page views load independently; confirmed lead/contact events use persisted IDs. */
export function MetaPixel() {
  const pathname = usePathname()
  const consent = useOptionalTrackingConsent()
  const lastPage = useRef<string | null>(null)

  useEffect(() => {
    const enabled = META_ENABLED && PUBLIC_PIXEL_ID === SERVICE_GHOST_META_DATASET_ID
    const allowed = enabled && consent === 'granted' && !!pathname
      && isSafeMetaPage(pathname, window.location.search, window.location.hostname)
    const page = pathname ? `${pathname}${window.location.search}` : null
    const transition = metaPageViewTransition(lastPage.current, page, allowed)
    lastPage.current = transition.nextPage
    if (!transition.track || !PUBLIC_PIXEL_ID) return
    ensureMetaPixel(PUBLIC_PIXEL_ID)
    window.fbq?.('trackSingle', PUBLIC_PIXEL_ID, 'PageView')
  }, [pathname, consent])

  return null
}
