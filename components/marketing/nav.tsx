import Link from 'next/link'
import { GhostMark } from './ghost-mark'
import { FixLeaksCta } from './fix-leaks-cta'
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF } from '@/lib/marketing/urls'

/** Landing header — mark + wordmark + call (when configured) + madder Book CTA. */
export function NavLanding() {
  return (
    <header className="sg-header sg-header-sticky">
      <Link href="/" className="sg-lockup">
        <GhostMark size={22} />
        <span className="sg-wordmark">Service Ghost</span>
      </Link>
      <div className="sg-header-ctas" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {SUPPORT_PHONE_HREF && (
          <a
            href={SUPPORT_PHONE_HREF}
            className="sg-btn sg-btn-ghost sg-btn-nav"
            aria-label={`Call ${SUPPORT_PHONE_DISPLAY}`}
          >
            <span className="sg-call-full" aria-hidden="true">
              Call {SUPPORT_PHONE_DISPLAY}
            </span>
            <span className="sg-call-short" aria-hidden="true">
              Call
            </span>
          </a>
        )}
        <FixLeaksCta ctaId="nav_book" className="sg-btn sg-btn-primary sg-btn-nav" align="end" />
      </div>
    </header>
  )
}

const SITE_LINKS = [
  { href: '/work/grow-moringa', label: 'Work', hideHand: true },
  { href: '/pricing', label: 'Pricing', hideHand: true },
  { href: '/ghost-care', label: 'Ghost Care', hideHand: true },
  { href: '/about', label: 'About', hideHand: true },
  { href: '/assessment', label: 'Free scorecard', hideHand: false },
] as const

/** Site nav — Work · Pricing · About · Free scorecard (Aug Pricing/Assessment). */
export function NavSite({ active }: { active?: 'work' | 'pricing' | 'about' | 'assessment' | 'care' }) {
  return (
    <header className="sg-header">
      <Link href="/" className="sg-lockup">
        <GhostMark size={24} />
        <span className="sg-wordmark">Service Ghost</span>
      </Link>
      <nav className="sg-nav-links">
        {SITE_LINKS.map((l) => {
          const key = l.href.includes('work')
            ? 'work'
            : l.href.includes('ghost-care')
              ? 'care'
              : l.href.includes('pricing')
                ? 'pricing'
                : l.href.includes('about')
                  ? 'about'
                  : 'assessment'
          const isActive = active === key
          return (
            <Link
              key={l.href}
              href={l.href}
              className={l.hideHand ? 'sg-hide-hand' : undefined}
              style={isActive ? { color: 'oklch(22% 0.045 290)' } : undefined}
            >
              {l.label}
            </Link>
          )
        })}
      </nav>
      <FixLeaksCta ctaId="nav_book" className="sg-btn sg-btn-primary sg-btn-nav" align="end" />
    </header>
  )
}

/** @deprecated Prefer NavLanding / NavSite — kept for any stray imports. */
export function Nav() {
  return <NavLanding />
}
