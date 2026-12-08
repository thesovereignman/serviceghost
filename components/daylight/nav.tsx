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
  const scorecardOn = pathname === '/assessment'
  // Trade pages (/for/<trade>) use the v2 template, which sits on Asphalt.
  const ink = /^\/for\/[^/]+\/?$/.test(pathname)

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  useEffect(() => {
    const frame = window.requestAnimationFrame(closeMobile)
    return () => window.cancelAnimationFrame(frame)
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
    const scrollY = window.scrollY
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
    }
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.width = '100%'
    return () => {
      html.style.overflow = prev.htmlOverflow
      body.style.overflow = prev.bodyOverflow
      body.style.position = prev.bodyPosition
      body.style.top = prev.bodyTop
      body.style.width = prev.bodyWidth
      window.scrollTo(0, scrollY)
    }
  }, [mobileOpen])

  return (
    <header className={`nav${ink ? ' nav-ink' : ''}${mobileOpen ? ' is-open' : ''}`}>
      <div className="wrap">
        <Link href="/" className="lockup" prefetch={false}>
          <GhostMark size={24} />
          <span className="wordmark">Service Ghost</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <WhoWeServeDesktop active={whoOn} />
          <ServicesDesktop active={servicesOn} />
          <Link prefetch={false} href="/ghost-care" className={careOn ? 'on' : undefined}>
            Ghost Care
          </Link>
          <Link prefetch={false} href="/pricing" className={pricingOn ? 'on' : undefined}>
            Pricing
          </Link>
        </nav>
        <div className="nav-right">
          <TrackedLink
            href={scorecardOn ? '#assessment-form' : '/book'}
            ctaId={scorecardOn ? 'nav_scorecard' : 'nav_book'}
            ctaText={scorecardOn ? 'Get free scorecard' : 'Fix My Leaks'}
            className="btn btn-s btn-primary"
          >
            {scorecardOn ? 'Free Scorecard' : 'Fix My Leaks'}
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
          <Link prefetch={false}
            href="/ghost-care"
            className={careOn ? 'on' : undefined}
            onClick={closeMobile}
          >
            Ghost Care
          </Link>
          <Link prefetch={false}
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
