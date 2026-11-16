import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { OPTIONAL_TRACKING_COOKIE } from '@/lib/analytics/consent'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const scorecardId = searchParams.get('id')

  if (!scorecardId) {
    return NextResponse.json({ error: 'Missing scorecard ID' }, { status: 400 })
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  }

  const priceId = process.env.STRIPE_SCORECARD_UNLOCK_PRICE_ID
  if (!priceId) {
    return NextResponse.json({ error: 'Scorecard unlock price not configured' }, { status: 500 })
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2026-09-30.endive',
    })
    const price = await stripe.prices.retrieve(priceId)
    if (!price.active || price.currency !== 'usd' || price.unit_amount !== 9700 || price.type !== 'one_time') {
      console.error('[stripe-checkout] configured scorecard price does not match the $97 offer')
      return NextResponse.json({ error: 'Scorecard unlock is temporarily unavailable' }, { status: 503 })
    }
    
    const origin = request.nextUrl.origin
    const consented = request.headers.get('sec-gpc') !== '1'
      && request.cookies.get(OPTIONAL_TRACKING_COOKIE)?.value === 'granted'
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${origin}/scorecard/${scorecardId}/v3?unlocked=true`,
      cancel_url: `${origin}/scorecard/${scorecardId}/v3`,
      metadata: {
        scorecard_id: scorecardId,
        ...(consented ? {
          optional_tracking_consent: 'granted',
          optional_tracking_consent_at: new Date().toISOString(),
        } : {}),
      },
    })

    if (!session.url) {
      return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
    }

    return NextResponse.redirect(session.url)
  } catch {
    console.error('[stripe-checkout] Failed to create session')
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
