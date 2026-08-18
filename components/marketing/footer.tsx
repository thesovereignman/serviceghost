import Link from 'next/link'
import { GhostMark } from './ghost-mark'
import { SocialLinks } from './social-links'

const FOOTER_LINKS = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/job-capture', label: 'Job Capture' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/assessment', label: 'Assessment' },
  { href: '/about', label: 'About' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
] as const

/** Landing footer — mono strip (Aug Landing Page). */
export function FooterLanding() {
  return (
    <footer className="sg-footer-landing" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 14 }}>
      <span className="sg-footer-landing-left">
        <GhostMark size={15} solid />
        <span>You own the accounts. You keep the data. Tampa &amp; San Francisco.</span>
      </span>
      <SocialLinks variant="footer" />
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
      <span>Service Ghost</span>
    </footer>
  )
}

/** Simple site footer (Aug Pricing / Assessment). */
export function FooterSite({ tagline = 'Automated, human-reviewed, back within a day.' }: { tagline?: string }) {
  return (
    <footer className="sg-footer-site" style={{ flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      <span>Service Ghost</span>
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
        aria-label="Site"
      >
        {FOOTER_LINKS.map((l) => (
          <Link key={l.href} href={l.href} style={{ color: 'inherit', opacity: 0.8 }}>
            {l.label}
          </Link>
        ))}
      </nav>
      <SocialLinks variant="footer" />
      <span>{tagline}</span>
    </footer>
  )
}

/** @deprecated Prefer FooterLanding / FooterSite */
export function Footer() {
  return <FooterLanding />
}
