import Link from 'next/link'
import { COPY, CORE_PROBLEMS, CORE_TRADES, MONEY, ROUTES } from '@/lib/commerce/offer'
import { GhostMark } from './ghost-mark'

const FOOTER_LINKS = [
  { href: ROUTES.jobCapture, label: 'Job Capture' },
  { href: ROUTES.howItWorks, label: 'How it works' },
  { href: ROUTES.pricing, label: 'Pricing' },
  { href: ROUTES.scorecard, label: 'Scorecard' },
  { href: ROUTES.about, label: 'About' },
  { href: ROUTES.namecrawl, label: 'Namecrawl' },
  { href: ROUTES.privacy, label: 'Privacy' },
  { href: ROUTES.terms, label: 'Terms' },
] as const

function FooterNav() {
  return (
    <nav
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '10px 18px',
        fontFamily: 'var(--sg-font-mono)',
        fontSize: 11,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
      aria-label="Site"
    >
      {FOOTER_LINKS.map((l) => (
        <Link key={l.href} href={l.href} style={{ color: 'inherit', opacity: 0.85 }}>
          {l.label}
        </Link>
      ))}
    </nav>
  )
}

function FooterTrades() {
  return (
    <nav
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px 16px',
        fontFamily: 'var(--sg-font-mono)',
        fontSize: 11,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
      aria-label="Trades"
    >
      {CORE_TRADES.map((t) => (
        <Link key={t.href} href={t.href} style={{ color: 'inherit', opacity: 0.85 }}>
          {t.name}
        </Link>
      ))}
      {CORE_PROBLEMS.map((p) => (
        <Link key={p.href} href={p.href} style={{ color: 'inherit', opacity: 0.85 }}>
          {p.name}
        </Link>
      ))}
    </nav>
  )
}

/** Landing footer — national positioning, core legal/nav only. */
export function FooterLanding() {
  return (
    <footer className="sg-footer-landing" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 14 }}>
      <span className="sg-footer-landing-left">
        <GhostMark size={15} solid />
        <span>{COPY.geography}</span>
      </span>
      <FooterNav />
      <FooterTrades />
      <span>Service Ghost · {MONEY.jobCapture} Job Capture Launch</span>
    </footer>
  )
}

/** Simple site footer. */
export function FooterSite({ tagline = COPY.geography }: { tagline?: string }) {
  return (
    <footer className="sg-footer-site" style={{ flexWrap: 'wrap', gap: 16 }}>
      <span>Service Ghost</span>
      <FooterNav />
      <span>{tagline}</span>
    </footer>
  )
}

/** @deprecated Prefer FooterLanding / FooterSite */
export function Footer() {
  return <FooterLanding />
}
