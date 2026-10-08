import type { Metadata } from 'next'
import Link from 'next/link'
import { FooterLanding } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'

export const metadata: Metadata = {
  title: 'Get Started',
  description: 'Ghost System: $4,997 setup + $500/month. Book a Launch Call or get your free Job Leak Score.',
  robots: { index: false, follow: false },
}

/** Checkout → Start page (no deposit; redirects to Job Leak Score or Launch Call). */
export default function CheckoutPage() {
  return (
    <div className="sg-rail">
      <header
        className="sg-header"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <Link href="/" className="sg-lockup">
          <GhostMark size={24} />
          <span className="sg-wordmark">Service Ghost</span>
        </Link>
      </header>

      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 92, textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h1
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(32px, 4.5vw, 48px)',
              lineHeight: 1.08,
              fontWeight: 400,
              margin: '0 0 22px',
            }}
          >
            Ready to get started?
          </h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 38px', maxWidth: '54ch', marginInline: 'auto' }}>
            Ghost System is <strong style={{ color: 'var(--sg-ink)', fontWeight: 600 }}>$4,997 setup + $500/month</strong>. 
            Setup: lead-capture website you own, voice agent on the phones, GBP cleanup — live in 72 business hours. 
            Monthly: voice agent stays live, GBP management, leak monitoring. Start with a free Job Leak Score or book a Launch Call.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 360, margin: '0 auto' }}>
            <Link
              href="/#scan"
              className="sg-btn sg-btn-primary"
              style={{ padding: '18px 28px', fontSize: 14, textAlign: 'center' }}
            >
              Get Job Leak Score (Free)
            </Link>
            <Link
              href="/book"
              className="sg-btn sg-btn-ghost"
              style={{ padding: '18px 28px', fontSize: 14, textAlign: 'center' }}
            >
              Book Launch Call
            </Link>
          </div>
          <p
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              lineHeight: 1.7,
              color: 'var(--sg-muted)',
              marginTop: 28,
            }}
          >
            No deposit required. <Link href="/pricing">See pricing →</Link>
          </p>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
