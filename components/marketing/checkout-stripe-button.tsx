'use client'

import { captureEvent } from '@/lib/analytics/posthog'

/** Stripe Payment Link CTA — fires before navigation. */
export function CheckoutStripeButton({
  href,
  label = 'Continue to Stripe · $2,498.50',
  event = 'checkout_cta_click',
}: {
  href: string
  label?: string
  event?: string
}) {
  return (
    <a
      className="sg-btn sg-btn-primary"
      href={href}
      style={{ width: '100%', padding: 16, textAlign: 'center' }}
      onClick={() =>
        captureEvent(event, {
          offer: 'job-capture-launch',
          amount_cents: 249850,
        })
      }
    >
      {label}
    </a>
  )
}
