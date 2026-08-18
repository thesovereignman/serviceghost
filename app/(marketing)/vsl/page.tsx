import type { Metadata } from 'next'
import Link from 'next/link'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { FooterLanding } from '@/components/marketing/footer'
import { SocialLinks } from '@/components/marketing/social-links'
import { VslPlayer } from '@/components/marketing/vsl-player'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = pageMetadata({
  title: 'A film · Job Capture',
  description:
    'Put $1 in. Take $2 out. Watch the Job Capture film, then run a free Job Leak Assessment.',
  path: '/vsl',
})

/** VSL Page.dc.html — Theater (1a). Film not shot; placeholder player + timed CTA. */
export default function VslPage() {
  return (
    <div className="sg-rail" style={{ background: 'var(--sg-ink)', color: 'var(--sg-paper)' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '18px clamp(20px, 4.5vw, 44px)',
          borderBottom: '1.5px solid oklch(95.5% 0.018 90 / 0.3)',
        }}
      >
        <Link href="/" className="sg-lockup" style={{ color: 'var(--sg-paper)' }}>
          <GhostMark size={22} />
          <span className="sg-wordmark">Service Ghost</span>
        </Link>
        <div className="sg-header-end">
          <SocialLinks variant="nav" />
          <span
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              opacity: 0.7,
            }}
          >
            A film · 07:12
          </span>
        </div>
      </header>

      <section
        className="sg-pad"
        style={{ paddingTop: 64, paddingBottom: 56, textAlign: 'center', borderBottom: 'none' }}
      >
        <div
          className="sg-eyebrow"
          style={{ color: 'oklch(95.5% 0.018 90 / 0.7)', marginBottom: 18 }}
        >
          Job capture for money trades
        </div>
        <h1
          style={{
            fontSize: 'clamp(33px, 5.4vw, 58px)',
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            margin: '0 auto 28px',
            maxWidth: '16ch',
            textWrap: 'balance',
            color: 'var(--sg-paper)',
          }}
        >
          Put $1 in. Take $2 out.
        </h1>
        <VslPlayer />
      </section>

      <section
        className="sg-pad"
        style={{
          paddingTop: 48,
          paddingBottom: 48,
          background: 'var(--sg-paper)',
          color: 'var(--sg-ink)',
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(24px, 3vw, 32px)', margin: '0 0 20px' }}>Asked, briefly.</h2>
          <details style={{ borderTop: '1px solid var(--sg-rule)', padding: '14px 0' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 15 }}>
              What does it cost after?
            </summary>
            <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '8px 0 0' }}>
              Launch is $4,997 one-off. Ghost Agent is $497 a month, month to month. Ad budgets stay yours.
            </p>
          </details>
          <details style={{ borderTop: '1px solid var(--sg-rule)', borderBottom: '1px solid var(--sg-rule)', padding: '14px 0' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 15 }}>
              How much of my time does it take?
            </summary>
            <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '8px 0 0' }}>
              A Launch Call and a clear install plan. Minutes, not a pitch deck.
            </p>
          </details>
        </div>
      </section>

      <div style={{ background: 'var(--sg-paper)' }}>
        <FooterLanding />
      </div>
    </div>
  )
}
