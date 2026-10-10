import type { Metadata } from 'next'
import { CheckoutContent } from '@/components/daylight/content/checkout'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Pay for Ghost System via Stripe. $4,997. Month 1 of Ghost Care included.',
  robots: { index: false, follow: false },
}

export default function CheckoutPage() {
  return <CheckoutContent />
}
