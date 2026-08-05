import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { template: '%s — Service Ghost', default: 'Service Ghost' },
  description:
    'DFY job capture for money trades. Live lead-capture site in 72 business hours. Tampa & San Francisco.',
}

/**
 * Marketing shell — Paper Ghost · Qali.
 * `.sg-wool` is the fixed grain lattice from the Aug handoff. Do not remove
 * and do not paint opaque backgrounds on `.sg-rail` (that hides the wool).
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing">
      <div className="sg-wool" aria-hidden="true" />
      {children}
    </div>
  )
}
