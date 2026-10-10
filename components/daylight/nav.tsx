'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useState } from 'react'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { isServicesPath, isSolutionsPath } from '@/lib/marketing/solutions-menu'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import {
  ServicesAccordion,
  ServicesDesktop,
  WhoWeServeAccordion,
  WhoWeServeDesktop,
} from '@/components/daylight/solutions-menu'

function isOn(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/')
}

export function DaylightNav() {
  const pathname = usePathname() || '/'
  const drawerId = useId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const whoOn = isSolutionsPath(pathname)
  const servicesOn = isServicesPath(pathname)
  const careOn = isOn(pathname, '/ghost-care')
  const pricingOn = isOn(pathname, '/pricing')

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  useEffect(() => {
    closeMobile()
  }, [pathname, closeMobile])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeMobile()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileOpen, closeMobile])

  useEffect(() => {
    if (!mobileOpen) return
    const html = document.documentElement
    const { body } = document
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
    }
  }, [mobileOpen])

  return (
    <header className={`nav${mobileOpen ? ' is-open' : ''}`}>
      <div className="wrap">
        <Link href="/" className="lockup">
          <GhostMark size={24} />
          <span className="wordmark">Service Ghost</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <WhoWeServeDesktop active={whoOn} />
          <ServicesDesktop active={servicesOn} />
          <Link href="/ghost-care" className={careOn ? 'on' : undefined}>
            Ghost Care
          </Link>
          <Link href="/pricing" className={pricingOn ? 'on' : undefined}>
            Pricing
          </Link>
        </nav>
        <div className="nav-right">
          <TrackedLink
            href="/book"
            ctaId="nav_book"
            ctaText="Fix My Leaks"
            className="btn btn-s btn-primary"
          >
            Fix My Leaks
          </TrackedLink>
          <button
            type="button"
            className="nav-burger"
            aria-expanded={mobileOpen}
            aria-controls={drawerId}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span aria-hidden />
            <span aria-hidden />
          </button>
        </div>
      </div>
      <nav id={drawerId} className="nav-drawer" aria-label="Primary" hidden={!mobileOpen}>
        <div className="wrap">
          <WhoWeServeAccordion active={whoOn} />
          <ServicesAccordion active={servicesOn} />
          <Link
            href="/ghost-care"
            className={careOn ? 'on' : undefined}
            onClick={closeMobile}
          >
            Ghost Care
          </Link>
          <Link
            href="/pricing"
            className={pricingOn ? 'on' : undefined}
            onClick={closeMobile}
          >
            Pricing
          </Link>
        </div>
      </nav>
    </header>
  )
}
