'use client'

import { usePathname } from 'next/navigation'
import { DaylightFooter } from '@/components/daylight/footer'
import { DaylightNav } from '@/components/daylight/nav'
import { LiveSiteFooter, LiveSiteNav } from '@/components/daylight/live-site-chrome'
import { usesLiveSiteChrome } from '@/lib/marketing/live-chrome-paths'

export function MarketingChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/'
  const liveOnly = usesLiveSiteChrome(pathname)

  if (liveOnly) {
    // Match prior DaylightNav: in-page scorecard CTA only on /assessment itself.
    const primaryCta = pathname === '/assessment' ? 'assessment' : 'book'
    return (
      <>
        <LiveSiteNav primaryCta={primaryCta} />
        <span id="main-content" tabIndex={-1} className="skip-target" />
        {children}
        <LiveSiteFooter />
      </>
    )
  }

  return (
    <>
      <DaylightNav />
      <span id="main-content" tabIndex={-1} className="skip-target" />
      {children}
      <DaylightFooter />
    </>
  )
}
