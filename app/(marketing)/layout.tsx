import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { template: '%s — Service Ghost', default: 'Service Ghost' },
  description:
    'Job Capture for owner-operated home-service companies across the US. Live lead-capture site in 72 business hours.',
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
