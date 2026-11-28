import { createBookingReference } from '@/lib/analytics/booking/context'
import { GROWTHOS_WIDGET_URL, widgetWithContext } from '@/lib/analytics/booking/calendar'
import { requestHasOptionalTrackingConsent } from '@/lib/analytics/consent-server'
import { readFirstTouchCookie } from '@/lib/analytics/first-touch'

/** Stored HTML reports can embed this handoff without running tracking scripts. */
export async function GET(request: Request) {
  const widget = new URL(GROWTHOS_WIDGET_URL)
  widget.searchParams.set('embed', 'true')
  if (
    process.env.VERCEL_ENV === 'production' &&
    new URL(request.url).origin === 'https://serviceghost.ai' &&
    request.headers.get('sec-fetch-site') === 'same-origin' &&
    (await requestHasOptionalTrackingConsent())
  ) {
    try {
      const reference = await createBookingReference(readFirstTouchCookie(request.headers.get('cookie')))
      if (reference) widgetWithContext(widget, reference)
    } catch {
      console.error('[booking] report attribution unavailable')
    }
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: widget.toString(),
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
    },
  })
}
