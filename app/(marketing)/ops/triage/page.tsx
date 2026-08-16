import Link from 'next/link'
import type { Metadata } from 'next'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'

export const metadata: Metadata = {
  title: 'Operator Triage',
  description: 'Triage Scorecard submissions and install queue.',
  robots: { index: false, follow: false },
}

export default function OpsTriagePage() {
  return (
    <div className="sg-rail">
      <NavLanding />
      <section
        className="sg-pad"
        style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
          Triage · scaffold
        </div>
        <h1
          style={{
            fontSize: 'clamp(32px, 4.5vw, 44px)',
            lineHeight: 1.06,
            margin: '0 0 16px',
            maxWidth: '18ch',
          }}
        >
          Queue lives in GHL sales until this screen is built.
        </h1>
        <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
          Spec: <code>Operator Triage.dc.html</code>. For now: pull Scorecard form rows + dial outcomes into
          GHL sales stages per <code>docs/GHL-API.md</code>.
        </p>
        <Link className="sg-btn sg-btn-ghost" href="/ops">
          ← Operator Desk
        </Link>
      </section>
      <FooterLanding />
    </div>
  )
}
