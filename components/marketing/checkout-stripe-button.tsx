'use client'

import { captureEvent } from '@/lib/analytics/posthog'

/** Stripe Payment Link CTA — fires before navigation. */
export function CheckoutStripeButton({
  href,
  label = 'Continue to Stripe · $2,498.50',
}: {
  href: string
  label?: string
}) {
  return (
    <a
      className="sg-btn sg-btn-primary"
      href={href}
      style={{ width: '100%', padding: 16, textAlign: 'center' }}
      onClick={() => {
        captureEvent('checkout_cta_click', {
          offer: 'ghost-system',
          amount_cents: 249850,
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
