import { NextRequest, NextResponse } from 'next/server'
import { OPTIONAL_TRACKING_COOKIE } from '@/lib/analytics/consent'
import { FIRST_TOUCH_COOKIE, parseFirstTouch } from '@/lib/analytics/first-touch'
import { issueCheckoutReference } from '@/lib/analytics/stripe-attribution'
import { STRIPE_CHECKOUT_URL } from '@/lib/marketing/urls'

export const dynamic = 'force-dynamic'

/** A checkout redirect always uses the merchant's existing configured destination. */
export async function GET(request: NextRequest) {
  const destination = new URL(STRIPE_CHECKOUT_URL)
  if (
    process.env.VERCEL_ENV === 'production' &&
    destination.origin === 'https://buy.stripe.com' &&
    !destination.searchParams.has('client_reference_id') &&
    request.headers.get('sec-gpc') !== '1' &&
    request.cookies.get(OPTIONAL_TRACKING_COOKIE)?.value === 'granted'
  ) {
    try {
      const touch = parseFirstTouch(request.cookies.get(FIRST_TOUCH_COOKIE)?.value)
      const reference = await issueCheckoutReference('ghost_system', touch)
      if (reference) destination.searchParams.set('client_reference_id', reference)
    } catch {
      console.warn('[checkout] optional campaign reference unavailable')
    }
  }
  const response = NextResponse.redirect(destination, 303)
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}
