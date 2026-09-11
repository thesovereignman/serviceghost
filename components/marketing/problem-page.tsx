import Link from 'next/link'
import { FunnelContext } from '@/components/analytics/FunnelContext'
import { CtaPair } from '@/components/marketing/cta'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { PricingSnapshot } from '@/components/marketing/pricing-snapshot'
import { PROCESS_PROOF, ProofSection } from '@/components/marketing/proof-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, CORE_PROBLEMS, OFFER, ROUTES } from '@/lib/commerce/offer'
import type { ProblemContent } from '@/lib/marketing/problems'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export function ProblemPageView({ problem }: { problem: ProblemContent }) {
  const jsonLd = graphSchema(
    organizationSchema(),
    breadcrumbSchema([
      { name: 'Home', path: ROUTES.home },
      { name: problem.name, path: problem.href },
    ]),
    serviceSchema({
      name: problem.name,
      description: problem.intro,
      url: problem.href,
      offers: [
        {
          name: OFFER.jobCapture.name,
          description: COPY.jobCapturePriceStack,
          price: String(OFFER.jobCapture.price),
          url: ROUTES.jobCapture,
        },
      ],
    }),
    faqPageSchema(problem.faqs)
  )

  const flow =
    problem.slug === 'estimate-follow-up'
      ? PROCESS_PROOF.estimateFlow
      : PROCESS_PROOF.missedCallFlow

  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <FunnelContext problem={problem.slug} />
      <NavSite />

      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          {problem.name}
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
          {problem.h1}
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 12px' }}>
          {problem.intro}
        </p>
        <p style={{ fontSize: 15, fontWeight: 600, margin: '0 0 28px', maxWidth: '54ch' }}>{problem.idea}</p>
        <p style={{ fontSize: 15, margin: '0 0 28px', fontWeight: 600 }}>{COPY.nearCta}</p>
        <CtaPair location={`problem-${problem.slug}-hero`} />
      </section>

      {problem.sections.map((section) => (
        <section
          key={section.heading}
          className="sg-pad"
          style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
        >
          <h2 style={{ fontSize: 26, margin: '0 0 14px', maxWidth: '28ch' }}>{section.heading}</h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
            {section.body}
          </p>
        </section>
      ))}

      <ProofSection type="process" heading="Example workflow">
        <ol style={{ margin: 0, padding: '0 0 0 1.2em', maxWidth: '58ch', fontSize: 15.5, lineHeight: 1.7 }}>
          {flow.map((s) => (
            <li key={s} style={{ marginBottom: 8 }}>
              {s}
            </li>
          ))}
        </ol>
      </ProofSection>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 20px' }}>Pricing and deposit</h2>
        <PricingSnapshot location={`problem-${problem.slug}-pricing`} />
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 22, margin: '0 0 12px' }}>Trades this shows up in</h2>
        <p style={{ fontSize: 15, margin: '0 0 16px' }}>
          {problem.relatedTrades.map((t, i) => (
            <span key={t.href}>
              {i > 0 ? ' · ' : null}
              <Link href={t.href} style={{ color: 'var(--sg-ink)' }}>
                {t.label}
              </Link>
            </span>
          ))}
        </p>
        <p style={{ fontSize: 14, color: 'var(--sg-muted)' }}>
          Other problems:{' '}
          {CORE_PROBLEMS.filter((p) => p.slug !== problem.slug).map((p, i) => (
            <span key={p.href}>
              {i > 0 ? ' · ' : null}
              <Link href={p.href} style={{ color: 'var(--sg-ink)' }}>
                {p.name}
              </Link>
            </span>
          ))}
        </p>
      </section>

      <FaqSection items={problem.faqs} heading={`${problem.name} questions`} />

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
        <h2 style={{ fontSize: 'clamp(25px, 3vw, 34px)', margin: '0 0 14px' }}>Book a Launch Call, or see what is leaking.</h2>
        <p style={{ fontSize: 15, opacity: 0.8, maxWidth: '48ch', margin: '0 0 24px' }}>{COPY.depositLine}</p>
        <CtaPair location={`problem-${problem.slug}-footer`} />
      </section>

      <FooterSite />
    </div>
  )
}
