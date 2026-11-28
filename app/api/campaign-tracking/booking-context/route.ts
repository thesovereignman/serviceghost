import { createBookingReference } from '@/lib/analytics/booking/context'
import { requestHasOptionalTrackingConsent } from '@/lib/analytics/consent-server'
import { readFirstTouchCookie } from '@/lib/analytics/first-touch'

export async function POST(request: Request) {
  const origin = new URL(request.url).origin
  const denied = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
  if (
    process.env.VERCEL_ENV !== 'production' ||
    origin !== 'https://serviceghost.ai' ||
    request.headers.get('origin') !== origin ||
    !(await requestHasOptionalTrackingConsent())
  )
    return denied()
  try {
    const context = await createBookingReference(readFirstTouchCookie(request.headers.get('cookie')))
    return context ? Response.json(context, { headers: { 'Cache-Control': 'no-store' } }) : denied()
  } catch {
    // Booking continues on the untagged calendar if optional attribution is unavailable.
    console.error('[booking] attribution unavailable')
    return denied()
  }
}
