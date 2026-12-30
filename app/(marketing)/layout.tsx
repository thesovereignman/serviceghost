import type { Metadata } from 'next'
import '@/app/daylight.css'
import { MarketingChrome } from '@/components/daylight/marketing-chrome'
import { OptionalMarketingScripts } from '@/components/analytics/OptionalMarketingScripts'
import { MetaPixel } from '@/components/analytics/MetaPixel'
import { displayFont } from '@/lib/fonts/display'

export const metadata: Metadata = {
  title: { template: '%s | Service Ghost', default: 'Service Ghost' },
  description:
    'Service Ghost has been acquired by CompanyArc. Submit a request below or visit CompanyArc to read our story.',
}

/** Marketing shell: Paper Ghost Daylight. The skip link is the first focusable element. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`sg-daylight ${displayFont.variable}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <MarketingChrome>{children}</MarketingChrome>
      <OptionalMarketingScripts />
      <MetaPixel />
    </div>
  )
}
