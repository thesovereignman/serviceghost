'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useId, useState } from 'react'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF } from '@/lib/marketing/urls'
import { isSolutionsPath } from '@/lib/marketing/solutions-menu'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { SolutionsAccordion, SolutionsDesktop } from '@/components/daylight/solutions-menu'

const LINKS = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
] as const

const AFTER_LINKS = [
  { href: '/ai-answering-service-for-contractors', label: 'Answering options' },
  { href: '/assessment', label: 'Free score' },
] as const

function isOn(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + '/')
}

export function DaylightNav() {
  const pathname = usePathname() || '/'
  const drawerId = useId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const solutionsOn = isSolutionsPath(pathname)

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

  return (
    <header className={`nav${mobileOpen ? ' is-open' : ''}`}>
      <div className="wrap">
        <Link href="/" className="lockup">
          <GhostMark size={24} />
          <span className="wordmark">Service Ghost</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={isOn(pathname, l.href) ? 'on' : undefined}>
              {l.label}
            </Link>
          ))}
          <SolutionsDesktop active={solutionsOn} />
          {AFTER_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={isOn(pathname, l.href) ? 'on' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nav-right">
          {SUPPORT_PHONE_HREF ? (
            <a className="callink" href={SUPPORT_PHONE_HREF}>
              <svg
                className="ic"
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {SUPPORT_PHONE_DISPLAY}
            </a>
          ) : null}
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
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isOn(pathname, l.href) ? 'on' : undefined}
              onClick={closeMobile}
            >
              {l.label}
            </Link>
          ))}
          <SolutionsAccordion active={solutionsOn} />
          {AFTER_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isOn(pathname, l.href) ? 'on' : undefined}
              onClick={closeMobile}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  )
}
