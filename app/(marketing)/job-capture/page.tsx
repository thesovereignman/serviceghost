import Link from 'next/link'
import { CtaPair } from '@/components/marketing/cta'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { PricingSnapshot } from '@/components/marketing/pricing-snapshot'
import { PROCESS_PROOF, ProofSection } from '@/components/marketing/proof-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, CORE_PROBLEMS, CORE_TRADES, MONEY, OFFER, ROUTES } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'
import { JOB_CAPTURE_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Job Capture Launch',
  description: `Job Capture Launch ${MONEY.jobCapture} — ${MONEY.deposit} to start. Live lead-capture site in your GHL plus Ghost on the phones in ${OFFER.jobCapture.launchWindowBusinessHours} business hours.`,
  path: ROUTES.jobCapture,
})

const INCLUDED = [
  `Live GHL capture site ≤${OFFER.jobCapture.launchWindowBusinessHours} business hours`,
  'Mobile-first forms → CRM · calendar-ready',
  'Missed-call / after-hours path',
  'Estimate follow-up that books',
  'Month 1 Ghost Agent included',
  `Then ${MONEY.ghostMonthly}/month, month-to-month`,
] as const

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Job Capture', path: ROUTES.jobCapture },
  ]),
  serviceSchema({
    name: OFFER.jobCapture.name,
    description: COPY.jobCapturePriceStack,
    url: ROUTES.jobCapture,
    offers: [
      {
        name: OFFER.jobCapture.name,
        description: COPY.jobCapturePriceStack,
        price: String(OFFER.jobCapture.price),
        url: ROUTES.jobCapture,
      },
    ],
  }),
  faqPageSchema([...JOB_CAPTURE_FAQS])
)

export default function JobCapturePage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="job-capture" />

      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Flagship · {OFFER.jobCapture.name}
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '16ch',
          }}
        >
          What is Job Capture?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 16px' }}>
          Job Capture is Service Ghost&apos;s flagship for roofing, HVAC, plumbing, and electrical owners: a
          mobile-first lead-capture site in{' '}
          <strong style={{ fontWeight: 600, color: 'var(--sg-ink)' }}>your</strong> GoHighLevel plus a Ghost on
          missed and after-hours calls — so jobs book while owners stay on the tools.
        </p>
        <p style={{ fontSize: 16, fontWeight: 600, margin: '0 0 28px' }}>{COPY.nearCta}</p>
        <CtaPair location="job-capture-hero" />
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderRight: '1.5px solid var(--sg-rule)' }}>
          <h2 style={{ fontSize: 28, lineHeight: 1.12, margin: '0 0 20px' }}>What&apos;s included</h2>
          <div style={{ fontSize: 15, lineHeight: 1.9 }}>
            {INCLUDED.map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 10 }}>
                {t}
              </div>
            ))}
          </div>
        </div>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 28, lineHeight: 1.12, margin: '0 0 20px' }}>Who it&apos;s for</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px' }}>
            {COPY.geography} When the leak is a weak capture site <em>and</em> uncovered phones.
          </p>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>{COPY.vsReceptionist}</p>
          <p style={{ marginTop: 24, fontSize: 14 }}>
            {CORE_TRADES.map((t, i) => (
              <span key={t.href}>
                {i > 0 ? ' · ' : null}
                <Link href={t.href} style={{ color: 'var(--sg-ink)' }}>
                  {t.name}
                </Link>
              </span>
            ))}
          </p>
        </div>
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 16px' }}>Deposit</h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 24px' }}>
          {COPY.depositLine} Month 1 Ghost Agent is included in the {MONEY.jobCapture}. Do not add the
          standalone {MONEY.ghostSetup} Ghost Agent setup on top.
        </p>
        <PricingSnapshot location="job-capture-pricing" showCtas={false} />
      </section>

      <ProofSection type="process" heading="72-hour launch process">
        <div className="sg-panel" style={{ maxWidth: 760 }}>
          {PROCESS_PROOF.launchChecklist.map(([title, body], i, arr) => (
            <div
              key={title}
              style={{
                padding: '16px 22px',
                borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
              }}
            >
              <strong>{title}.</strong> <span style={{ color: 'var(--sg-muted)' }}>{body}</span>
            </div>
          ))}
        </div>
      </ProofSection>

      <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 40, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <p style={{ fontSize: 15, color: 'var(--sg-muted)', margin: 0 }}>
          Related:{' '}
          {CORE_PROBLEMS.map((p, i) => (
            <span key={p.href}>
              {i > 0 ? ' · ' : null}
              <Link href={p.href} style={{ color: 'var(--sg-ink)' }}>
                {p.name}
              </Link>
            </span>
          ))}
          {' · '}
          <Link href={ROUTES.howItWorks} style={{ color: 'var(--sg-ink)' }}>
            How it works
          </Link>
          {' · '}
          <Link href={ROUTES.pricing} style={{ color: 'var(--sg-ink)' }}>
            Pricing
          </Link>
        </p>
      </section>

      <FaqSection items={JOB_CAPTURE_FAQS} heading="Job Capture questions" />

      <section
        className="sg-pad"
        style={{
          paddingTop: 52,
          paddingBottom: 52,
          borderBottom: '1.5px solid var(--sg-ink)',
          background: 'var(--sg-ink)',
          color: 'var(--sg-paper)',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 'clamp(25px, 3vw, 34px)',
            lineHeight: 1.1,
            marginBottom: 14,
            maxWidth: '22ch',
          }}
        >
          Start with a Launch Call.
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.6, opacity: 0.8, maxWidth: '48ch', margin: '0 0 24px' }}>
          {COPY.depositLine}
        </p>
        <CtaPair location="job-capture-footer" />
      </section>

      <FooterSite />
    </div>
  )
}
