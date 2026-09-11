import Link from 'next/link'
import { CtaPair } from '@/components/marketing/cta'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { PricingSnapshot } from '@/components/marketing/pricing-snapshot'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, MONEY, OFFER, ROUTES } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'
import { HOW_IT_WORKS_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'How it works',
  description:
    'Score the leak, pick the path, go live in 72 business hours, then cover phones — Job Capture for roofing, HVAC, plumbing, and electrical owners across the US.',
  path: ROUTES.howItWorks,
})

const STEPS = [
  {
    n: '01',
    title: 'Score the leak',
    body: 'Start with a free Job Leak Scorecard. We map site and phone gaps in owner language — jobs and calls, not SEO scores. Skip this if you already want the install.',
  },
  {
    n: '02',
    title: 'Pick the path',
    body: `Book a Launch Call. Default is Job Capture Launch (${MONEY.jobCapture}). Website Launch (${MONEY.websiteLaunch}) if phones are covered. Standalone Ghost Agent (${COPY.standaloneGhost}) if the site is already fine.`,
  },
  {
    n: '03',
    title: 'Go live in 72 business hours',
    body: `We install a capture snapshot into your GoHighLevel. ${COPY.launchWindowLong}`,
  },
  {
    n: '04',
    title: 'Cover phones + follow-up',
    body: 'Missed calls, after-hours, and estimate follow-up route to a booking path wired to the same CRM. You stay on the tools; jobs book into the calendar.',
  },
] as const

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'How it works', path: ROUTES.howItWorks },
  ]),
  faqPageSchema([...HOW_IT_WORKS_FAQS])
)

export default function HowItWorksPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="how-it-works" />

      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          How it works · four steps
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '18ch',
          }}
        >
          How does Service Ghost work?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 16px' }}>
          {COPY.whatIsServiceGhost}
        </p>
        <p style={{ fontSize: 15, fontWeight: 600, margin: '0 0 28px' }}>{COPY.nearCta}</p>
        <CtaPair location="how-it-works-hero" />
      </section>

      <section style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        {STEPS.map((step, i) => (
          <div
            key={step.n}
            className="sg-pad"
            style={{
              paddingTop: 40,
              paddingBottom: 40,
              borderBottom: i < STEPS.length - 1 ? '1px solid var(--sg-rule)' : undefined,
              display: 'grid',
              gridTemplateColumns: 'minmax(72px, 100px) 1fr',
              gap: 24,
              alignItems: 'start',
            }}
          >
            <div style={{ fontFamily: 'var(--sg-font-mono)', fontSize: 13, letterSpacing: '0.1em', color: 'var(--sg-madder)' }}>
              {step.n}
            </div>
            <div>
              <h2 style={{ fontSize: 26, lineHeight: 1.15, margin: '0 0 12px' }}>{step.title}</h2>
              <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0, maxWidth: '58ch' }}>
                {step.body}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 26, margin: '0 0 16px' }}>Deposit</h2>
        <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 20px' }}>
          {COPY.depositLine} {OFFER.jobCapture.name} includes month 1 of Ghost Agent. After that,{' '}
          {MONEY.ghostMonthly}/month.
        </p>
        <PricingSnapshot location="how-it-works-pricing" showCtas={false} />
      </section>

      <FaqSection items={HOW_IT_WORKS_FAQS} heading="Straight answers" />

      <section
        className="sg-pad"
        style={{
          paddingTop: 48,
          paddingBottom: 48,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <p style={{ margin: 0, fontSize: 15, color: 'var(--sg-muted)', maxWidth: '42ch' }}>
          Next: get the free Scorecard, or skip to a Launch Call if you already know the leak.
        </p>
        <CtaPair location="how-it-works-footer" />
      </section>

      <p className="sg-pad" style={{ fontSize: 14, paddingTop: 20, paddingBottom: 20 }}>
        <Link href={ROUTES.jobCapture} style={{ color: 'var(--sg-ink)' }}>
          Job Capture
        </Link>
        {' · '}
        <Link href={ROUTES.pricing} style={{ color: 'var(--sg-ink)' }}>
          Pricing
        </Link>
      </p>

      <FooterSite />
    </div>
  )
}
