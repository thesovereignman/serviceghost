import Link from 'next/link'
import { CTA, ROUTES } from '@/lib/commerce/offer'
import { GhostMark } from './ghost-mark'
import { LaunchCallLink } from './cta'

const SITE_LINKS = [
  { href: ROUTES.jobCapture, label: 'Job Capture', key: 'job-capture' },
  { href: ROUTES.howItWorks, label: 'How It Works', key: 'how-it-works' },
  { href: ROUTES.trades, label: 'Trades', key: 'trades' },
  { href: ROUTES.pricing, label: 'Pricing', key: 'pricing' },
  { href: ROUTES.scorecard, label: 'Scorecard', key: 'assessment' },
] as const

export type NavActive = (typeof SITE_LINKS)[number]['key'] | 'book' | 'about' | 'work'

function Lockup() {
  return (
    <Link href="/" className="sg-lockup">
      <GhostMark size={22} />
      <span className="sg-wordmark">Service Ghost</span>
    </Link>
  )
}

/** Landing header — mark + wordmark + Book CTA. */
export function NavLanding() {
  return (
    <header className="sg-header sg-header-sticky">
      <Lockup />
      <LaunchCallLink location="nav-landing" className="sg-btn sg-btn-primary sg-btn-nav" />
    </header>
  )
}

/** Primary site nav: Job Capture · How It Works · Trades · Pricing · Scorecard · Book */
export function NavSite({ active }: { active?: NavActive }) {
  return (
    <header className="sg-header sg-header-sticky">
      <Lockup />
      <nav className="sg-nav-links sg-nav-links-desktop" aria-label="Primary">
        {SITE_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            style={active === l.key ? { color: 'oklch(22% 0.045 290)' } : undefined}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <LaunchCallLink location={`nav-${active ?? 'site'}`} className="sg-btn sg-btn-primary sg-btn-nav">
        {CTA.primary.label}
      </LaunchCallLink>
    </header>
  )
}

/** @deprecated Prefer NavLanding / NavSite — kept for any stray imports. */
export function Nav() {
  return <NavLanding />
}
