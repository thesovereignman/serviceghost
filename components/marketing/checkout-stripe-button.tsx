'use client'

import { captureEvent } from '@/lib/analytics/posthog'

/** Stripe Payment Link CTA — fires before navigation. */
export function CheckoutStripeButton({
  href,
  label = 'Continue to Stripe · $4,997',
}: {
  href: string
  label?: string
}) {
  return (
    <a
      className="btn btn-l btn-primary"
      href={href.startsWith('https://buy.stripe.com/') ? '/api/campaign/checkout' : href}
      style={{ width: '100%', textAlign: 'center' }}
      onClick={() => {
        captureEvent('checkout_cta_click', {
          offer: 'ghost-system',
          amount_cents: 499700,
        })
        captureEvent('cta_clicked', {
          cta_id: 'checkout_ghost_system',
          cta_text: label,
          page: '/checkout',
          destination: href,
        })
      }}
    >
      {label}
    </a>
  )
}
