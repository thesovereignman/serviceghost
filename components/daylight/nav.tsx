'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF } from '@/lib/marketing/urls'
import { TrackedLink } from '@/components/analytics/TrackedLink'

const LINKS = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/for/plumbing', label: 'Plumbing' },
  { href: '/ai-answering-service-for-contractors', label: 'Answering options' },
  { href: '/assessment', label: 'Free score' },
] as const

export function DaylightNav() {
  const pathname = usePathname() || '/'
  return (
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="lockup">
          <GhostMark size={24} />
          <span className="wordmark">Service Ghost</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((l) => {
            const on =
              pathname === l.href ||
              pathname.startsWith(l.href + '/') ||
              (l.href === '/assessment' && pathname.startsWith('/assessment'))
            return (
              <Link key={l.href} href={l.href} className={on ? 'on' : undefined}>
                {l.label}
              </Link>
            )
          })}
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
            ctaText="Fix My Leaks with Jason"
            className="btn btn-s btn-primary"
          >
            Fix My Leaks with Jason
          </TrackedLink>
        </div>
      </div>
    </header>
  )
}
