import type { Metadata } from 'next'
import { GasparSlot } from '@/components/gaspar/GasparSlot'

export const metadata: Metadata = {
  title: { template: '%s — Service Ghost', default: 'Service Ghost' },
  description:
    'Ghost System for high-ticket trades: a website you own, a phone agent, and a Google profile that works. Live in 72 business hours. Across the US.',
}

/**
 * Marketing shell — Paper Ghost · Qali.
 * `.sg-wool` is the fixed grain lattice from the Aug handoff. Do not remove
 * and do not paint opaque backgrounds on `.sg-rail` (that hides the wool).
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing">
      {/* ELU Analytics — marketing routes only. React 19 hoists async scripts into <head>. */}
      <script async src="https://elu.dev/v1/elu_pk_live_JySz07751T7Qr7eyla4QlubIss.js"></script>
      <div className="sg-wool" aria-hidden="true" />
      {children}
      <GasparSlot />
    </div>
  )
}
