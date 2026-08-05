import Link from 'next/link'
import { Nav } from '@/components/marketing/nav'
import { Footer } from '@/components/marketing/footer'

export const metadata = {
  title: 'Pricing',
  description: 'Job Capture Launch $4,997. Website Launch $1,997. Ghost Agent continuity. Free Scorecard.',
}

const BOOK = process.env.NEXT_PUBLIC_LAUNCH_CALL_URL || '/book'

const SKUS = [
  {
    role: 'Attraction',
    name: 'Job Leak Scorecard',
    price: 'Free',
    promise: 'One-page grade + fixes within a day → soft path to Launch Call.',
    cta: { href: '/scorecard', label: 'Get Scorecard' },
    primary: false,
  },
  {
    role: 'Warm deep dive',
    name: 'Service Ghost Assessment',
    price: '$999',
    promise: 'Discovery + report + review → scopes A/B/C. Refund if no clear map.',
    cta: { href: BOOK, label: 'Book Launch Call' },
    primary: false,
  },
  {
    role: 'Flagship',
    name: 'Job Capture Launch',
    price: '$4,997',
    promise: 'Live lead-capture site ≤72 business hours + Ghost path + month 1. 50% deposit.',
    cta: { href: BOOK, label: 'Book Launch Call' },
    primary: true,
  },
  {
    role: 'Downsell',
    name: 'Website Launch',
    price: '$1,997',
    promise: 'Live GHL lead-capture site in 72 business hours — site only.',
    cta: { href: BOOK, label: 'Book Launch Call' },
    primary: false,
  },
  {
    role: 'Continuity',
    name: 'Ghost Agent',
    price: '$997 + $497/mo',
    promise: 'Missed calls / after-hours / estimate follow-up → calendar.',
    cta: { href: BOOK, label: 'Book Launch Call' },
    primary: false,
  },
]

export default function PricingPage() {
  return (
    <>
      <Nav />
      <section style={{ padding: '64px 0 80px' }}>
        <div className="sg-inner">
          <p className="sg-eyebrow" style={{ color: 'var(--sg-madder)', fontSize: 11, marginBottom: 14 }}>
            Offer ladder
          </p>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', margin: '0 0 12px' }}>Pricing</h1>
          <p style={{ maxWidth: 520, color: 'var(--sg-ink-2)', marginBottom: 40 }}>
            Capacity capped at 4 installs / week. Client OS is your GoHighLevel — install + recipes +
            accountability, not hostage seats.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', border: '1.5px solid var(--sg-ink)' }}>
            {SKUS.map((sku, i) => (
              <div
                key={sku.name}
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(clamp(25%, calc((900px - 100vw) * 999), 100%), 1fr))',
                  gap: 16,
                  padding: 24,
                  borderTop: i === 0 ? undefined : '1px solid var(--sg-line)',
                  background: sku.primary ? 'var(--sg-card)' : 'var(--sg-bg)',
                }}
              >
                <div>
                  <div className="sg-mono" style={{ fontSize: 11, color: 'var(--sg-ink-2)', marginBottom: 8 }}>
                    {sku.role}
                  </div>
                  <div style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 26 }}>{sku.name}</div>
                </div>
                <div className="sg-mono" style={{ fontSize: 16, alignSelf: 'center' }}>
                  {sku.price}
                </div>
                <p style={{ margin: 0, color: 'var(--sg-ink-2)', fontSize: 14, alignSelf: 'center' }}>
                  {sku.promise}
                </p>
                <div style={{ alignSelf: 'center' }}>
                  <Link
                    href={sku.cta.href}
                    className="sg-btn"
                    style={{
                      display: 'inline-block',
                      background: sku.primary ? 'var(--sg-madder)' : 'transparent',
                      color: sku.primary ? '#f5f0e3' : 'var(--sg-ink)',
                      border: '1.5px solid var(--sg-ink)',
                      padding: '12px 16px',
                      fontSize: 11,
                      textDecoration: 'none',
                      borderRadius: 0,
                    }}
                  >
                    {sku.cta.label}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}
