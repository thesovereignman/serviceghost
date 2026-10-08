import Link from 'next/link'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { PRICING_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  FLAGSHIP_OFFERS,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Pricing',
  description:
    'Job Capture Launch $4,997 · Website Launch $1,997 · Ghost Agent $997 + $497/mo · Job Leak Scorecard free.',
  path: '/pricing',
})

const BOOK = '/book'

const pricingJsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing' },
  ]),
  serviceSchema({
    name: 'Service Ghost offers',
    description:
      'Job Capture, Website Launch, Ghost Agent, and free Job Leak Scorecard for money trades across the US.',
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
          Pricing · four things, four prices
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
          Every number is on this page.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          No &quot;contact us for pricing&quot;, no discovery call to find out what something costs. If you want
          the cheapest version of this: the scorecard is free and you can act on it yourself.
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
            A scan of your site, read by a person, back within a day. Named findings, ranked, with what
            we&apos;d fix first.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {['Full site scan', 'Human review', 'Ranked fix list', 'Yours to keep'].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <TrackedLink
            href="/assessment"
            ctaId="pricing_scorecard"
            ctaText="Start here"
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
          </TrackedLink>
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
            Job Capture Launch · most take this
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            $4,997
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, opacity: 0.7, marginBottom: 22 }}>
            one payment · ≤72 business hours
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            Live lead-capture website you own + Ghost on the phones + month 1. The default close when the site
            is the leak.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, opacity: 0.85, marginBottom: 24, flex: 1 }}>
            {[
              'Live lead-capture site ≤72h',
              'Forms → CRM · calendar-ready',
              'Missed-call / after-hours path',
              'Estimate follow-up that books',
              'Month 1 Ghost Agent included',
            ].map((t) => (
              <div
                key={t}
                style={{ borderTop: '1px solid oklch(95.5% 0.018 90 / .25)', paddingTop: 8 }}
              >
                {t}
              </div>
            ))}
          </div>
          <TrackedLink
            href={BOOK}
            ctaId="pricing_job_capture"
            ctaText="Book Job Capture"
            className="sg-btn sg-btn-primary"
            style={{ padding: 14, textAlign: 'center', fontSize: 12, letterSpacing: '0.08em' }}
          >
            Book Job Capture
          </TrackedLink>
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
            Website Launch
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            $1,997
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              color: 'var(--sg-muted)',
              marginBottom: 22,
            }}
          >
            one payment · ≤72 business hours
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            The site only. For owners whose phones are covered but the website is the leak.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {[
              'Live lead-capture site ≤72h',
              'Mobile-first · forms to CRM',
              'Calendar-ready booking path',
              'No Ghost Agent included',
            ].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <TrackedLink
            href={BOOK}
            ctaId="pricing_website_launch"
            ctaText="Book Website Launch"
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
            Book Website Launch
          </TrackedLink>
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
            Ghost Agent
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            $997
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              color: 'var(--sg-muted)',
              marginBottom: 22,
            }}
          >
            setup, then <span style={{ color: 'var(--sg-ink)' }}>$497/mo</span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            Covers missed calls, after-hours, and estimate follow-up so jobs book into the calendar. Cancel any
            month.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {[
              'Missed-call / after-hours cover',
              'Estimate follow-up sequences',
              'Best-fit voice agent per niche',
              'Month to month',
            ].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <TrackedLink
            href={BOOK}
            ctaId="pricing_ghost_agent"
            ctaText="Add Ghost Agent"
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
            Add Ghost Agent
          </TrackedLink>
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
              <strong style={{ fontWeight: 600 }}>Lock-in.</strong> Ghost Agent is month to month. Job Capture
              Launch is a one-off install.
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
              <span>Launch + Ghost Agent</span>
              <span>$4,997 + $997, then $497/mo</span>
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
            Not sure which one? The scorecard helps you choose.
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '52ch' }}>
            It tells you whether the leak is the site, the phones, or both. Free, back within a day — then book
            a Launch Call if you want it fixed.
          </div>
        </div>
        <TrackedLink
          href="/assessment"
          ctaId="pricing_get_scorecard"
          ctaText="Get Scorecard"
          className="sg-btn sg-btn-ghost"
          style={{ padding: '18px 28px', whiteSpace: 'nowrap' }}
        >
          Get Scorecard
        </TrackedLink>
      </section>

      <FaqSection items={PRICING_FAQS} heading="Pricing questions" />

      <FooterSite />
    </div>
  )
}
