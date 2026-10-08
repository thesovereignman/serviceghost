import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { PRICING_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Pricing — Ghost System',
  description:
    'Ghost System: $4,997 setup + $500/month. Lead-capture website you own, voice agent on the phones, Google Business Profile management. Live in 72 hours.',
  path: '/pricing',
})

const BOOK = '/book'

const GHOST_SYSTEM_OFFERS = [
  {
    name: 'Ghost System Setup',
    description:
      'One-time setup: lead-capture website you own, voice agent on the phones, and Google Business Profile cleanup. Live in 72 business hours or we work free until it is.',
    price: '4997',
    url: '/book',
  },
  {
    name: 'Ghost Managed',
    description:
      'Monthly service: voice agent stays live, GBP management, ongoing leak monitoring, and monthly leak report. $500/month, cancel anytime.',
    price: '500',
    url: '/book',
  },
]

const pricingJsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing' },
  ]),
  serviceSchema({
    name: 'Ghost System',
    description:
      'Missed calls become booked jobs. Setup $4,997 + monthly service $500. Lead-capture website, voice agent, and GBP management for high-ticket trades across the US.',
    url: '/pricing',
    offers: GHOST_SYSTEM_OFFERS,
  }),
  faqPageSchema([...PRICING_FAQS])
)

export default function PricingPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={pricingJsonLd} />
      <NavSite active="pricing" />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 'clamp(20px, 4.5vw, 44px)', borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Pricing — one offer, one price
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '20ch',
          }}
        >
          $4,997 setup + $500/month.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          No tiers. No &quot;contact us for pricing&quot;. One system: lead-capture website you own, voice agent on 
          the phones, and Google Business Profile management — live in 72 hours.
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 52, paddingBottom: 52, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div style={{ maxWidth: 860 }}>
          <div className="sg-panel" style={{ padding: 32 }}>
            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 12,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-madder)',
                marginBottom: 14,
              }}
            >
              Ghost System
            </div>
            <div
              style={{
                fontSize: 'clamp(32px, 4vw, 42px)',
                fontWeight: 700,
                lineHeight: 1.1,
                marginBottom: 24,
              }}
            >
              $4,997 setup + $500/month
            </div>

            <div style={{ marginBottom: 32 }}>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  marginBottom: 12,
                  color: 'var(--sg-ink)',
                }}
              >
                What you get in setup ($4,997 one-time):
              </h3>
              <div style={{ fontSize: 14.5, lineHeight: 1.9, color: 'var(--sg-muted)' }}>
                {[
                  'Lead-capture website you own — mobile-first, forms to CRM, calendar-ready',
                  'Voice agent on the phones — missed calls, after-hours, estimate follow-up',
                  'Google Business Profile cleanup — categories, services, photos, review path',
                  'Live in 72 business hours or we work free until it is',
                  'You own the accounts and the data — not a software subscription',
                ].map((t) => (
                  <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 10, paddingBottom: 2 }}>
                    {t}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  marginBottom: 12,
                  color: 'var(--sg-ink)',
                }}
              >
                What continues monthly ($500/month):
              </h3>
              <div style={{ fontSize: 14.5, lineHeight: 1.9, color: 'var(--sg-muted)' }}>
                {[
                  'Voice agent stays live — every missed call, after-hours, estimate follow-up covered',
                  'GBP management — ongoing updates, posts, photos, review replies',
                  'Leak monitoring — we track what breaks and fix it',
                  'Monthly leak report — calls answered, jobs booked, sources tracked',
                  'Cancel anytime — month-to-month, no lock-in',
                ].map((t) => (
                  <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 10, paddingBottom: 2 }}>
                    {t}
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 12,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--sg-muted)',
                padding: '16px 20px',
                background: 'var(--sg-raised)',
                borderRadius: 4,
                marginBottom: 24,
              }}
            >
              50% deposit ($2,498.50) reserves one of four weekly install slots. Deposits are non-refundable — 
              your slot is reserved and work starts immediately.
            </div>

            <Link
              href={BOOK}
              className="sg-btn sg-btn-primary"
              style={{ padding: '18px 28px', fontSize: 13, width: '100%', textAlign: 'center' }}
            >
              Book Launch Call
            </Link>
          </div>
        </div>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderRight: '1.5px solid var(--sg-rule)' }}>
          <h2 style={{ fontSize: 30, lineHeight: 1.1, margin: '0 0 22px' }}>What isn&apos;t included, ever</h2>
          <div style={{ fontSize: 14.5, lineHeight: 1.6 }}>
            <div style={{ padding: '13px 0', borderBottom: '1px solid var(--sg-rule)' }}>
              <strong style={{ fontWeight: 600 }}>Ad spend.</strong> We don&apos;t touch budgets. If you want
              ads, we&apos;ll say so and point you at someone.
            </div>
            <div style={{ padding: '13px 0', borderBottom: '1px solid var(--sg-rule)' }}>
              <strong style={{ fontWeight: 600 }}>A guaranteed revenue number.</strong> Nobody can honestly
              promise jobs booked. We promise site live in 72 business hours — or we work free until it is.
            </div>
            <div style={{ padding: '13px 0', borderBottom: '1px solid var(--sg-rule)' }}>
              <strong style={{ fontWeight: 600 }}>Lock-in.</strong> Ghost Managed is month-to-month. The $4,997 
              setup is one-time.
            </div>
            <div style={{ padding: '13px 0' }}>
              <strong style={{ fontWeight: 600 }}>Your data, resold.</strong> Never. It&apos;s yours and it
              stays in your accounts.
            </div>
          </div>
        </div>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 30, lineHeight: 1.1, margin: '0 0 22px' }}>The honest comparison</h2>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 13, lineHeight: 1.9 }}>
            {(
              [
                ['Agency retainer', '$2–5k/mo'],
                ['One junior marketer', '$1.8k/mo + time'],
                ['Doing it yourself', '~6 hrs/week'],
              ] as const
            ).map(([a, b]) => (
              <div
                key={a}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid var(--sg-rule)',
                }}
              >
                <span>{a}</span>
                <span>{b}</span>
              </div>
            ))}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                fontWeight: 600,
                color: 'var(--sg-ink)',
              }}
            >
              <span>Ghost System</span>
              <span>$4,997 + $500/mo</span>
            </div>
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '20px 0 0' }}>
            We install capture + phone coverage — not a content retainer. If you need a creative agency, say so
            and we&apos;ll tell you honestly.
          </p>
        </div>
      </section>

      <section
        id="leak-score"
        className="sg-pad"
        style={{
          paddingTop: 52,
          paddingBottom: 52,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 40,
          flexWrap: 'wrap',
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 'clamp(25px, 3vw, 34px)',
              lineHeight: 1.1,
              marginBottom: 10,
              maxWidth: '26ch',
            }}
          >
            Not ready? Start with the free Job Leak Score.
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '52ch' }}>
            Find your biggest job leak first: Maps rank vs competitors, AI assistant recommendations, review 
            health, after-hours coverage. Human-reviewed, back within a day.
          </div>
        </div>
        <Link href="/#scan" className="sg-btn sg-btn-ghost" style={{ padding: '18px 28px', whiteSpace: 'nowrap' }}>
          Get Job Leak Score
        </Link>
      </section>

      <FaqSection items={PRICING_FAQS} heading="Pricing questions" />

      <FooterSite />
    </div>
  )
}
