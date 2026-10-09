import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { FixLeaksCta } from '@/components/marketing/fix-leaks-cta'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { PRICING_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  FLAGSHIP_OFFERS,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Pricing: Ghost System $4,997, Ghost Care $497/mo',
  description:
    'Ghost System is $4,997 one time, live in 72 business hours or we work free. Ghost Care is $497/mo or $4,970/yr. Priority add-on $97/mo. The leak scorecard is free.',
  path: '/pricing',
  absolute: true,
})

const pricingJsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing' },
  ]),
  serviceSchema({
    name: 'Service Ghost offers',
    description:
      'Ghost System ($4,997 install), Ghost Care ($497/mo or $4,970/yr), Ghost Care Priority ($97/mo add-on), and the free Job Leak Scorecard for high-ticket trades across the US.',
    url: '/pricing',
    offers: FLAGSHIP_OFFERS,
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
          Pricing · two prices, both on this page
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
          Two prices. No &apos;call for a quote.&apos;
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          No &quot;contact us for pricing&quot;, and no call needed to find out what something costs. The
          cheapest version: the scorecard is free and you can act on it yourself.
        </p>
      </section>

      <section id="pricing" className="sg-pricing-grid">
        <div className="sg-pricing-card">
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              lineHeight: '13px',
              minHeight: 26,
              marginBottom: 14,
            }}
          >
            Job Leak Scorecard
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 38,
              lineHeight: 1,
              color: 'var(--sg-ink)',
              marginBottom: 6,
            }}
          >
            $0
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              color: 'var(--sg-muted)',
              marginBottom: 22,
            }}
          >
            once, per site
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            A scan of your site, read by a person, back within a day. Your Job Leak Score and your
            top 3 leaks.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {['Job Leak Score', 'Top 3 leaks', 'Human review', 'Yours to keep'].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <Link
            href="/assessment"
            style={{
              border: '1.5px solid var(--sg-ink)',
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: 14,
              textAlign: 'center',
              color: 'var(--sg-ink)',
            }}
          >
            Start here
          </Link>
        </div>

        <div className="sg-pricing-card sg-pricing-card-ink">
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              opacity: 0.7,
              lineHeight: '13px',
              minHeight: 26,
              marginBottom: 14,
            }}
          >
            Ghost System · the install
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            $4,997
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, opacity: 0.7, marginBottom: 22 }}>
            one time · 50% deposit · ≤72 business hours
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            Lead-capture website you own + a voice agent that answers missed and after-hours calls
            and hands off by message to the assigned lead manager + Google Business Profile
            cleanup. Live in 72 business hours or we work free until it is. Month 1 of Ghost Care
            included.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, opacity: 0.85, marginBottom: 24, flex: 1 }}>
            {[
              'Live lead-capture site ≤72h',
              'Forms → CRM · calendar-ready',
              'Voice agent: missed-call / after-hours, handed off to the lead manager',
              'Google Business Profile cleanup',
              'Month 1 Ghost Care included',
            ].map((t) => (
              <div
                key={t}
                style={{ borderTop: '1px solid oklch(95.5% 0.018 90 / .25)', paddingTop: 8 }}
              >
                {t}
              </div>
            ))}
          </div>
          <FixLeaksCta
            ctaId="pricing_ghost_system"
            className="sg-btn sg-btn-primary"
            style={{ padding: 14, textAlign: 'center', fontSize: 12, letterSpacing: '0.08em', width: '100%' }}
          />
        </div>

        <div className="sg-pricing-card">
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              lineHeight: '13px',
              minHeight: 26,
              marginBottom: 14,
            }}
          >
            Ghost Care
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            $497
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              color: 'var(--sg-muted)',
              marginBottom: 22,
            }}
          >
            /mo · or $4,970/yr · cancel any month
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            Keeps the Ghost System running: the voice agent answers missed and after-hours calls
            and hands off by message to the assigned lead manager, your Google Business Profile is
            managed, leaks are monitored, and you get a monthly leak report. No contract. No setup
            fee. Can be bought on its own.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {[
              'Voice agent stays live — answers, then hands off to the lead manager',
              'Google Business Profile management',
              'Ongoing leak monitoring + monthly leak report',
              'Optional Priority add-on $97/mo: 1-hour response during business hours',
            ].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <FixLeaksCta
            ctaId="pricing_ghost_care"
            className="sg-btn sg-btn-ghost"
            style={{
              border: '1.5px solid var(--sg-ink)',
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: 14,
              textAlign: 'center',
              color: 'var(--sg-ink)',
              width: '100%',
            }}
          />
          <p style={{ margin: '12px 0 0', fontSize: 13 }}>
            <Link href="/ghost-care" style={{ color: 'var(--sg-ink)' }}>
              What&apos;s in Ghost Care →
            </Link>
          </p>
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
              <strong style={{ fontWeight: 600 }}>Lock-in.</strong> Ghost Care is month to month (or a
              prepaid year). The Ghost System install is a one-time payment.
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
              <span>Ghost System + Ghost Care</span>
              <span>$4,997, then $497/mo</span>
            </div>
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '20px 0 0' }}>
            We install capture + phone coverage — not a content retainer. If you need a creative agency, say so
            and we&apos;ll tell you honestly.
          </p>
        </div>
      </section>

      <section
        id="assessment"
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
            Not sure where the leak is? Start with the scorecard.
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '52ch' }}>
            Your Job Leak Score and top 3 leaks across the site, the phones, and your Google listing.
            Free, back within a day. Then fix them with Jason in a free 15-minute call.
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <Link href="/assessment" className="sg-btn sg-btn-ghost" style={{ padding: '18px 28px', whiteSpace: 'nowrap' }}>
            Get Scorecard
          </Link>
          <FixLeaksCta ctaId="pricing_bottom" style={{ padding: '18px 28px' }} />
        </div>
      </section>

      <FaqSection items={PRICING_FAQS} heading="Pricing questions" />

      <FooterSite />
    </div>
  )
}
