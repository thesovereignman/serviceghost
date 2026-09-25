import Link from 'next/link'
import type { Metadata } from 'next'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'

export const metadata: Metadata = {
  title: 'Client Desk',
  description: 'Service Ghost client portal scaffold.',
  robots: { index: false, follow: false },
}

/** Scaffolding — Client Desk from brand handoff after first installs. */
export default function ClientDeskPage() {
  return (
    <div className="sg-rail">
      <NavLanding />
      <section
        className="sg-pad"
        style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Client Desk · scaffold
        </div>
        <h1
          style={{
            fontSize: 'clamp(36px, 5vw, 52px)',
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            margin: '0 0 16px',
            maxWidth: '14ch',
          }}
        >
          Your GHL is the desk until this portal ships.
        </h1>
        <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 560 }}>
          Spec: <code>brand/design_handoff/designs/Client Desk.dc.html</code>. Clients approve drafts and see
          Monday rhythm in their own GHL; this route is the future SG-branded shell.
        </p>
        <Link className="sg-btn sg-btn-primary" href="/book?intent=job-capture">
          Book Launch Call
        </Link>
      </section>
      <FooterLanding />
    </div>
  )
}
