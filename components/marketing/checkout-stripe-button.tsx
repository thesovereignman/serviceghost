'use client'

import { captureEvent } from '@/lib/analytics/posthog'
import { persistClientAttribution, utmQueryFromAttribution } from '@/lib/analytics/attribution-client'
import { FUNNEL_EVENTS } from '@/lib/analytics/funnel'
import { MONEY, OFFER } from '@/lib/commerce/offer'

/** Stripe Payment Link CTA — fires before navigation. Appends visitor id when present. */
export function CheckoutStripeButton({
  href,
  label = `Continue to Stripe · ${MONEY.deposit}`,
}: {
  href: string
  label?: string
}) {
  return (
    <a
      className="sg-btn sg-btn-primary"
      href={href}
      style={{ width: '100%', padding: 16, textAlign: 'center' }}
      onClick={(e) => {
        const attrs = persistClientAttribution()
        const qs = utmQueryFromAttribution(attrs)
        captureEvent(FUNNEL_EVENTS.deposit_cta_clicked, {
          offer: 'job-capture-launch',
          price: OFFER.jobCapture.price,
          amount_cents: Math.round(OFFER.jobCapture.deposit * 100),
          cta_location: 'checkout',
          landing_page: window.location.pathname,
          trade: attrs.trade,
          geo: attrs.geo,
          problem: attrs.problem,
          campaign: attrs.latest_touch_campaign || attrs.first_touch_campaign,
          lead_source: attrs.latest_touch_source || attrs.first_touch_source,
        })
        captureEvent(FUNNEL_EVENTS.deposit_started, {
          offer: 'job-capture-launch',
          price: OFFER.jobCapture.price,
          provider: 'stripe-payment-link',
        })
        if (qs) {
          e.preventDefault()
          const join = href.includes('?') ? '&' : '?'
          window.location.href = `${href}${join}${qs}`
        }
      }}
    >
      {label}
    </a>
  )
}
