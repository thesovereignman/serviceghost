import type { Metadata } from 'next'
import '@/app/daylight.css'
import { DaylightNav } from '@/components/daylight/nav'
import { DaylightFooter } from '@/components/daylight/footer'
import { OptionalMarketingScripts } from '@/components/analytics/OptionalMarketingScripts'
import { MetaPixel } from '@/components/analytics/MetaPixel'
import { displayFont } from '@/lib/fonts/display'

export const metadata: Metadata = {
  title: { template: '%s | Service Ghost', default: 'Service Ghost' },
  description:
    'Ghost System for high-ticket trades: a website you own, a phone agent, and a Google profile that works. Live in 72 business hours. Across the US.',
}

/** Marketing shell: Paper Ghost Daylight. The skip link is the first focusable element. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`sg-daylight ${displayFont.variable}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <DaylightNav />
      <span id="main-content" tabIndex={-1} className="skip-target" />
      {children}
      <DaylightFooter />
      <OptionalMarketingScripts />
      <MetaPixel />
    </div>
  )
}
