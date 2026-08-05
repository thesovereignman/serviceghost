import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { template: '%s — Service Ghost', default: 'Service Ghost' },
  description:
    'DFY job capture for money trades. Live lead-capture site in 72 business hours. Tampa & San Francisco.',
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <div className="marketing">{children}</div>
}
