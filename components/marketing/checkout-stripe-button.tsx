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
      className="sg-btn sg-btn-primary"
      href={href}
      style={{ width: '100%', padding: 16, textAlign: 'center' }}
      onClick={() =>
        captureEvent('checkout_cta_click', {
          offer: 'ghost-system-setup',
          amount_cents: 499700,
        })
      }
    >
      {label}
    </a>
  )
}
