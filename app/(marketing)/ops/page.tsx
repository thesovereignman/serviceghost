import Link from 'next/link'
import type { Metadata } from 'next'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'

export const metadata: Metadata = {
  title: 'Operator Desk',
  description: 'Service Ghost operator entry — triage Scorecards and installs.',
  robots: { index: false, follow: false },
}

/** Scaffolding — full Operator Desk UI from brand/design_handoff after Lightning cash. */
export default function OpsDeskPage() {
  return (
    <div className="sg-rail">
      <NavLanding />
      <section
        className="sg-pad"
        style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Operator Desk · scaffold
        </div>
        <h1
          style={{
            fontSize: 'clamp(36px, 5vw, 52px)',
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            margin: '0 0 16px',
            maxWidth: '16ch',
          }}
        >
          Run the desk from GHL sales + client GHL until the native UI ships.
        </h1>
        <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 560 }}>
          Brand spec: Operator Desk / Triage in <code>brand/design_handoff/designs/</code>. Ops notes:{' '}
          <code>docs/OPS-DESK.md</code> · Scorecard rubric: <code>docs/SCORECARD-RUBRIC.md</code>.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link className="sg-btn sg-btn-primary" href="/ops/triage">
            Triage queue
          </Link>
          <Link className="sg-btn sg-btn-ghost" href="/dashboard">
            Hub dashboard
          </Link>
          <Link className="sg-btn sg-btn-ghost" href="/assessment">
            Scorecard form
          </Link>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
