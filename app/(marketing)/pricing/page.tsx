import Link from 'next/link'
import { CtaPair, LaunchCallLink, ScorecardLink } from '@/components/marketing/cta'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, MONEY, OFFER, ROUTES } from '@/lib/commerce/offer'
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
  description: `${OFFER.jobCapture.name} ${MONEY.jobCapture} · ${MONEY.deposit} to start · Website Launch ${MONEY.websiteLaunch} · standalone Ghost Agent ${COPY.standaloneGhost} · Job Leak Scorecard free.`,
  path: ROUTES.pricing,
})

const pricingJsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: ROUTES.pricing },
  ]),
  serviceSchema({
    name: 'Service Ghost offers',
    description: `Job Capture, Website Launch, standalone Ghost Agent, and free Job Leak Scorecard for owner-operated home-service companies across the US.`,
    url: ROUTES.pricing,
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
          Pricing · every number on this page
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
          Job Capture Launch is {MONEY.jobCapture}.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          {COPY.depositLine} {COPY.month1}. {COPY.thenMonthly}. Standalone Ghost Agent is a separate offer — do
          not add {MONEY.ghostSetup} on top of Job Capture.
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
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            {MONEY.scorecard}
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, color: 'var(--sg-muted)', marginBottom: 22 }}>
            once, per site
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            A scan of your site, read by a person, back within a day. Named findings, ranked, with what we&apos;d
            fix first.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {['Full site scan', 'Human review', 'Ranked fix list', 'Yours to keep'].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <ScorecardLink location="pricing-scorecard-card" style={{ padding: 14, width: '100%' }}>
            Get Job Leak Scorecard
          </ScorecardLink>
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
            Job Capture Launch · flagship
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            {MONEY.jobCapture}
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, opacity: 0.7, marginBottom: 22 }}>
            {MONEY.deposit} to start · {MONEY.balance} when live
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            Live lead-capture site in your GHL + Ghost on the phones + month 1. The default when the site and the
            phones both leak.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, opacity: 0.85, marginBottom: 24, flex: 1 }}>
            {[
              `Live GHL capture site ≤${OFFER.jobCapture.launchWindowBusinessHours} business hours`,
              'Forms → CRM · calendar-ready',
              'Missed-call / after-hours path',
              'Estimate follow-up that books',
              'Month 1 Ghost Agent included',
              `Then ${MONEY.ghostMonthly}/month`,
            ].map((t) => (
              <div key={t} style={{ borderTop: '1px solid oklch(95.5% 0.018 90 / .25)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <LaunchCallLink location="pricing-job-capture-card" style={{ padding: 14, width: '100%' }}>
            Start with a Launch Call
          </LaunchCallLink>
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
            {MONEY.websiteLaunch}
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, color: 'var(--sg-muted)', marginBottom: 22 }}>
            one payment · ≤{OFFER.websiteLaunch.launchWindowBusinessHours} business hours
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            The site only. For owners whose phones are covered but the website is the leak.
          </p>
          <div style={{ fontSize: 13.5, lineHeight: 1.9, color: 'var(--sg-muted)', marginBottom: 24, flex: 1 }}>
            {[
              'Live GHL capture site ≤72h',
              'Mobile-first · forms to CRM',
              'Calendar-ready booking path',
              'No Ghost Agent included',
            ].map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {t}
              </div>
            ))}
          </div>
          <LaunchCallLink
            location="pricing-website-launch-card"
            className="sg-btn sg-btn-ghost"
            style={{ padding: 14, width: '100%' }}
          >
            Book Website Launch
          </LaunchCallLink>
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
            Standalone Ghost Agent
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 38, lineHeight: 1, marginBottom: 6 }}>
            {MONEY.ghostSetup}
          </div>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 11, color: 'var(--sg-muted)', marginBottom: 22 }}>
            setup, then <span style={{ color: 'var(--sg-ink)' }}>{MONEY.ghostMonthly}/mo</span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 20px' }}>
            For shops whose site is already fine. Covers missed calls, after-hours, and estimate follow-up.
            Not added to Job Capture Launch.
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
          <LaunchCallLink
            location="pricing-ghost-agent-card"
            className="sg-btn sg-btn-ghost"
            style={{ padding: 14, width: '100%' }}
          >
            Add Ghost Agent
          </LaunchCallLink>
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
              promise jobs booked. We promise site live in {OFFER.jobCapture.launchWindowBusinessHours} business
              hours — or we work free until it is.
            </div>
            <div style={{ padding: '13px 0', borderBottom: '1px solid var(--sg-rule)' }}>
              <strong style={{ fontWeight: 600 }}>Lock-in.</strong> Ghost Agent is month to month. Job Capture
              Launch is a one-off install.
            </div>
            <div style={{ padding: '13px 0' }}>
              <strong style={{ fontWeight: 600 }}>Your data, resold.</strong> Never. It&apos;s yours and it stays
              in your accounts.
            </div>
          </div>
        </div>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 30, lineHeight: 1.1, margin: '0 0 22px' }}>Do not conflate the two Ghost prices</h2>
          <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 13, lineHeight: 1.9 }}>
            {(
              [
                ['Job Capture Launch total', MONEY.jobCapture],
                ['Deposit to begin', MONEY.deposit],
                ['Balance when live', MONEY.balance],
                ['Month 1 Ghost Agent', 'Included'],
                ['Then Ghost Agent', `${MONEY.ghostMonthly}/mo`],
                ['Standalone Ghost setup (only if not Job Capture)', MONEY.ghostSetup],
              ] as const
            ).map(([a, b]) => (
              <div
                key={a}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 0',
                  borderBottom: '1px solid var(--sg-rule)',
                }}
              >
                <span>{a}</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '20px 0 0' }}>
            {COPY.geography}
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
            Not sure? The Scorecard answers it.
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '52ch' }}>
            It tells you whether the leak is the site, the phones, or both. Free, back within a day — then book
            a Launch Call if you want it fixed. Ready to buy? Skip the Scorecard.
          </div>
        </div>
        <CtaPair location="pricing-bottom" />
      </section>

      <FaqSection items={PRICING_FAQS} heading="Pricing questions" />

      <p className="sg-pad" style={{ fontSize: 14, paddingTop: 24, paddingBottom: 24 }}>
        <Link href={ROUTES.jobCapture} style={{ color: 'var(--sg-ink)' }}>
          Job Capture details
        </Link>
        {' · '}
        <Link href={ROUTES.howItWorks} style={{ color: 'var(--sg-ink)' }}>
          How it works
        </Link>
      </p>

      <FooterSite />
    </div>
  )
}
