'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useOptionalTrackingConsent } from '@/components/analytics/TrackingConsent'
import { isSafePublicTrackingUrl } from '@/lib/analytics/internal'

/** Third-party marketing scripts load only after an affirmative choice. */
export function OptionalMarketingScripts() {
  const pathname = usePathname()
  const consent = useOptionalTrackingConsent()
  if (consent !== 'granted') return null
  if (typeof window === 'undefined' || !isSafePublicTrackingUrl(pathname || '/', window.location.search, window.location.hostname)) return null

  return (
    <>
      <Script id="elu-analytics" src="https://elu.dev/v1/elu_pk_live_JySz07751T7Qr7eyla4QlubIss.js" strategy="afterInteractive" />
    </>
  )
}
