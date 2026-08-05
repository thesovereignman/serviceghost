import Link from 'next/link'
import { Logo } from './logo'

export function Footer() {
  return (
    <footer
      style={{
        background: '#161616',
        color: '#c5c1b5',
        padding: '64px 24px 32px',
        fontFamily: 'var(--sg-font-sans)',
      }}
    >
      <div
        className="sg-grid-5"
        style={{
          gap: 40,
          maxWidth: 1180,
          margin: '0 auto',
          fontSize: 13,
        }}
      >
        {/* Brand column */}
        <div>
          <Logo inverted />
          <p style={{ fontSize: 13, marginTop: 14, color: '#bdb59d', maxWidth: 280, lineHeight: 1.6 }}>
            We are the growth team SMBs hire when they don&apos;t want to hire a growth team. Built on agents, billed on outcomes.
          </p>
          <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
            {['tw', 'li', 'gh'].map((s) => (
              <div
                key={s}
                style={{
                  width: 32,
                  height: 32,
                  background: '#2a2a2a',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 10,
                  color: '#6a6a6a',
                  fontFamily: 'var(--sg-font-mono)',
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>

        {/* Products */}
        <FooterCol
          title="Products"
          links={[
            { label: 'Ad Campaigns AI', href: '/products/ad-campaigns-ai' },
            { label: 'Content Engine', href: '/products/content-engine' },
            { label: 'Lifecycle Loops', href: '/products/lifecycle-loops' },
            { label: 'Creative Studio', href: '/products/creative-studio' },
            { label: 'Attribution Lens', href: '/products/attribution-lens' },
            { label: 'Custom Agents', href: '/products/custom-agents' },
          ]}
        />

        {/* Solutions */}
        <FooterCol
          title="Solutions"
          links={[
            { label: 'Local services', href: '/solutions/local-services' },
            { label: 'Restaurants', href: '/solutions/restaurants-retail' },
            { label: 'eCommerce', href: '/solutions/ecommerce' },
            { label: 'Home services', href: '/solutions/home-services' },
            { label: 'Franchises', href: '/solutions/franchises' },
            { label: 'Agencies', href: '/solutions/agencies' },
          ]}
        />

        {/* Resources */}
        <FooterCol
          title="Resources"
          links={[
            { label: 'Blog', href: '/blog' },
            { label: 'Case studies', href: '/customers' },
            { label: 'Changelog', href: '/blog/whats-new-v4' },
            { label: 'Manifesto', href: '/manifesto' },
          ]}
        />

        {/* Company */}
        <FooterCol
          title="Company"
          links={[
            { label: 'About', href: '/about' },
            { label: 'Customers', href: '/customers' },
            { label: 'Pricing', href: '/pricing' },
            { label: 'Website Redesign — $199', href: '/redesign' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </div>

      {/* Bottom bar */}
      <div
        className="sg-footer-bottom"
        style={{
          maxWidth: 1180,
          margin: '40px auto 0',
          borderTop: '1px solid #2a2a2a',
          paddingTop: 22,
          color: '#8a8579',
          fontSize: 12,
          fontFamily: 'var(--sg-font-sans)',
        }}
      >
        <div>© 2026 Service Ghost, Inc.</div>
        <div style={{ display: 'flex', gap: 16 }}>
          <span>Terms</span>
          <span>Privacy</span>
          <span>Security</span>
        </div>
      </div>
    </footer>
  )
}

type FooterLink = string | { label: string; href: string }

function FooterCol({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h5
        style={{
          color: '#fff',
          fontSize: 12,
          textTransform: 'uppercase',
          letterSpacing: '.1em',
          margin: '0 0 14px',
          fontFamily: 'var(--sg-font-mono)',
          fontWeight: 500,
        }}
      >
        {title}
      </h5>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
        {links.map((l) => {
          const label = typeof l === 'string' ? l : l.label
          const href = typeof l === 'string' ? '#' : l.href
          return (
            <li key={label}>
              <Link
                href={href}
                style={{ color: '#c5c1b5', textDecoration: 'none', fontSize: 13 }}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
