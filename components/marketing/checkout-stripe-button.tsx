'use client'

import { track } from '@/lib/analytics/posthog'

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
      data-cta-id="checkout_job_capture_deposit"
      data-attr="checkout_job_capture_deposit"
      onClick={() =>
        track('cta_clicked', {
          cta_id: 'checkout_job_capture_deposit',
          cta_text: label,
          page: '/checkout',
          destination: href,
        })
      }
    >
      {label}
    </a>
  )
}
