import Link from 'next/link'
import { GhostMark } from './ghost-mark'
import { SocialLinks } from './social-links'

/** Landing header — mark + wordmark + social + madder Book CTA (Aug Landing Page). */
export function NavLanding() {
  return (
    <header className="sg-header sg-header-sticky">
      <Link href="/" className="sg-lockup">
        <GhostMark size={22} />
        <span className="sg-wordmark">Service Ghost</span>
      </Link>
      <div className="sg-header-end">
        <SocialLinks variant="nav" />
        <Link href="/book" className="sg-btn sg-btn-primary sg-btn-nav">
          Book Launch Call
        </Link>
      </div>
    </header>
  )
}

const SITE_LINKS = [
  { href: '/work/grow-moringa', label: 'Work', hideHand: true },
  { href: '/pricing', label: 'Pricing', hideHand: true },
  { href: '/about', label: 'About', hideHand: true },
  { href: '/assessment', label: 'Free assessment', hideHand: false },
] as const

/** Site nav — Work · Pricing · About · Free assessment (Aug Pricing/Assessment). */
export function NavSite({ active }: { active?: 'work' | 'pricing' | 'about' | 'assessment' }) {
  return (
    <header className="sg-header">
      <Link href="/" className="sg-lockup">
        <GhostMark size={24} />
        <span className="sg-wordmark">Service Ghost</span>
      </Link>
      <div className="sg-header-end">
        <nav className="sg-nav-links">
          {SITE_LINKS.map((l) => {
            const key = l.href.includes('work')
              ? 'work'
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
        <SocialLinks variant="nav" />
      </div>
    </header>
  )
}

/** @deprecated Prefer NavLanding / NavSite — kept for any stray imports. */
export function Nav() {
  return <NavLanding />
}
