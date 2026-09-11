import { ScorecardViewed } from '@/components/analytics/FunnelContext'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { CtaPair } from '@/components/marketing/cta'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { PricingSnapshot } from '@/components/marketing/pricing-snapshot'
import { PROCESS_PROOF, ProofSection } from '@/components/marketing/proof-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, MONEY, OFFER, ROUTES } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'
import { ASSESSMENT_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Job Leak Scorecard',
  description:
    'Free Job Leak Scorecard — scan of your site, named findings, back within a day. No call, no pitch attached. Not an SEO audit.',
  path: ROUTES.scorecard,
})

const assessmentJsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Job Leak Scorecard', path: ROUTES.scorecard },
  ]),
  faqPageSchema([...ASSESSMENT_FAQS])
)

export default function AssessmentPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={assessmentJsonLd} />
      <ScorecardViewed variant="assessment-page" />
      <NavSite active="assessment" />

      <section id="assessment" className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderRight: '1.5px solid var(--sg-ink)' }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Free Job Leak Scorecard · no call required
          </div>
          <h1
            style={{
              fontSize: 'clamp(38px, 5.5vw, 62px)',
              lineHeight: 1.02,
              letterSpacing: '-0.02em',
              margin: '0 0 22px',
              maxWidth: '16ch',
            }}
          >
            See what your site is losing.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '50ch', margin: '0 0 34px' }}>
            A free Job Leak Scorecard (Assessment is the explanatory name — never an &quot;audit&quot;). Website,
            name, email. We scan it, a person reads the results, and the report is back within a day. No call,
            no pitch attached. If you already want the install, book a Launch Call instead.
          </p>

          <div
            className="sg-seam-grid"
            style={{
              maxWidth: 560,
              gridTemplateColumns: 'repeat(auto-fit, minmax(clamp(30%, calc((1260px - 100vw) * 999), 100%), 1fr))',
            }}
          >
            {(
              [
                ['Step one', 'The scan runs. Every page, every form, every link.'],
                ['Step two', "A person reads it and cuts anything that isn't true."],
                ['Within a day', 'The report lands in your inbox.'],
              ] as const
            ).map(([label, body]) => (
              <div key={label} className="sg-seam-cell" style={{ background: 'var(--sg-paper)', padding: '18px 20px' }}>
                <div
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: label === 'Within a day' ? 'var(--sg-ink)' : 'var(--sg-muted)',
                    lineHeight: '13px',
                    minHeight: 26,
                    marginBottom: 8,
                  }}
                >
                  {label}
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.5 }}>{body}</div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="sg-pad"
          style={{
            paddingTop: 72,
            paddingBottom: 72,
            background: 'var(--sg-raised)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <AssessmentForm surface="page" />
        </div>
      </section>

      <ProofSection type="process" heading="What the Scorecard looks at — not a published /100 score">
        <p style={{ fontSize: 15, color: 'var(--sg-muted)', maxWidth: '58ch', margin: '0 0 20px' }}>
          We store structured observations so a reviewer can work the file. We do not publish an arbitrary
          weighted score until a methodology is approved.
        </p>
        <div className="sg-panel" style={{ maxWidth: 760 }}>
          {['Mobile capture', 'Call capture', 'Speed-to-lead', 'Estimate follow-up', 'Trust / conversion'].map(
            (row, i, arr) => (
              <div
                key={row}
                style={{
                  padding: '14px 22px',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
                  fontSize: 15,
                }}
              >
                {row}
              </div>
            )
          )}
        </div>
        <div className="sg-panel" style={{ maxWidth: 760, marginTop: 16 }}>
          {PROCESS_PROOF.launchChecklist.map(([title, body], i, arr) => (
            <div
              key={title}
              style={{
                padding: '14px 22px',
                borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
              }}
            >
              <strong>{title}.</strong> <span style={{ color: 'var(--sg-muted)' }}>{body}</span>
            </div>
          ))}
        </div>
      </ProofSection>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 12px' }}>If you already know you want the install</h2>
        <p style={{ fontSize: 16, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 20px' }}>
          {OFFER.jobCapture.name} is {MONEY.jobCapture}. {COPY.depositLine} Do not wait on a Scorecard if you are
          ready for a Launch Call.
        </p>
        <PricingSnapshot location="scorecard-pricing" />
      </section>

      <FaqSection items={ASSESSMENT_FAQS} heading="Scorecard questions" />

      <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 40, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <CtaPair location="scorecard-footer" />
      </section>

      <FooterSite />
    </div>
  )
}
