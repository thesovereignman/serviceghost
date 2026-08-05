import type { Metadata } from 'next'
import Link from 'next/link'
import { FooterLanding } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Pay the first half of Job Capture Launch — 50% deposit via Stripe.',
  robots: { index: false, follow: false },
}

const STRIPE = process.env.NEXT_PUBLIC_STRIPE_CHECKOUT_URL

/** Checkout.dc.html — deposit page. Wire Stripe Payment Link when ready. noindex. */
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
        <span
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
          }}
        >
          Secure · Stripe
        </span>
      </header>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 72 }}>
        <div
          className="sg-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            maxWidth: 920,
            margin: '0 auto',
          }}
        >
          <div style={{ padding: 34, borderRight: '1.5px solid var(--sg-ink)' }}>
            <h1
              style={{
                fontFamily: 'var(--sg-font-serif)',
                fontSize: 28,
                lineHeight: 1.1,
                fontWeight: 400,
                margin: '0 0 22px',
              }}
            >
              Pay the first half.
            </h1>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 24px' }}>
              Job Capture Launch is $4,997. 50% deposit starts the clock. Balance invoiced on go-live — not
              charged automatically.
            </p>
            {STRIPE ? (
              <a
                className="sg-btn sg-btn-primary"
                href={STRIPE}
                style={{ width: '100%', padding: 16, textAlign: 'center' }}
              >
                Continue to Stripe · $2,498.50
              </a>
            ) : (
              <div>
                <div
                  className="sg-btn sg-btn-primary"
                  style={{ width: '100%', padding: 16, textAlign: 'center', opacity: 0.45, pointerEvents: 'none' }}
                  aria-disabled
                >
                  Stripe link not configured
                </div>
                <p
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 11,
                    lineHeight: 1.7,
                    color: 'var(--sg-muted)',
                    marginTop: 14,
                  }}
                >
                  Set <code>NEXT_PUBLIC_STRIPE_CHECKOUT_URL</code> to the Payment Link. Until then use{' '}
                  <Link href="/book">Book Launch Call</Link>.
                </p>
              </div>
            )}
          </div>
          <div style={{ padding: 34 }}>
            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 11,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
                marginBottom: 16,
              }}
            >
              Job Capture Launch
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 14.5, lineHeight: 1.55 }}>
              {[
                'Live lead-capture site in your GHL ≤72 business hours',
                'Ghost on the phones — missed / after-hours / estimate follow-up',
                'Month 1 Ghost Agent included',
                'You own the GHL account',
              ].map((line) => (
                <li
                  key={line}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid var(--sg-rule)',
                  }}
                >
                  {line}
                </li>
              ))}
            </ul>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 22,
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 14,
              }}
            >
              <span>Due today</span>
              <span>$2,498.50</span>
            </div>
          </div>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
