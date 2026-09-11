import Link from 'next/link'
import { FunnelContext } from '@/components/analytics/FunnelContext'
import { CtaPair } from '@/components/marketing/cta'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { PricingSnapshot } from '@/components/marketing/pricing-snapshot'
import { PROCESS_PROOF, ProofSection } from '@/components/marketing/proof-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, CORE_TRADES, OFFER, ROUTES } from '@/lib/commerce/offer'
import type { TradeContent } from '@/lib/marketing/trades'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export function TradePageView({ trade }: { trade: TradeContent }) {
  const jsonLd = graphSchema(
    organizationSchema(),
    breadcrumbSchema([
      { name: 'Home', path: ROUTES.home },
      { name: 'Trades', path: ROUTES.trades },
      { name: trade.name, path: trade.href },
    ]),
    serviceSchema({
      name: `Job Capture for ${trade.name}`,
      description: trade.intro,
      url: trade.href,
      offers: [
        {
          name: OFFER.jobCapture.name,
          description: COPY.jobCapturePriceStack,
          price: String(OFFER.jobCapture.price),
          url: ROUTES.jobCapture,
        },
      ],
    }),
    faqPageSchema(trade.faqs)
  )

  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <FunnelContext trade={trade.slug} />
      <NavSite active="trades" />

      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          {trade.name} · Job Capture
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
          {trade.h1}
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 16px' }}>
          {trade.intro}
        </p>
        <p style={{ fontSize: 15, color: 'var(--sg-ink)', margin: '0 0 28px', fontWeight: 600 }}>{COPY.nearCta}</p>
        <CtaPair location={`trade-${trade.slug}-hero`} />
      </section>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 'clamp(27px, 3.4vw, 38px)', margin: '0 0 16px', maxWidth: '24ch' }}>
          {trade.problemHeading}
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: '0 0 24px' }}>
          {trade.problemBody}
        </p>
        <ul style={{ margin: 0, padding: '0 0 0 1.2em', maxWidth: '54ch', fontSize: 15, lineHeight: 1.7 }}>
          {trade.situations.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        {trade.leaks.map((leak, i) => (
          <div
            key={leak.title}
            className="sg-pad"
            style={{
              paddingTop: 48,
              paddingBottom: 48,
              borderRight: i === 0 ? '1.5px solid var(--sg-rule)' : undefined,
              background: i === 1 ? 'var(--sg-raised)' : undefined,
            }}
          >
            <h2 style={{ fontSize: 26, margin: '0 0 12px' }}>Where {trade.name.toLowerCase()} jobs leak: {leak.title}</h2>
            <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>{leak.body}</p>
          </div>
        ))}
      </section>
      <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 40, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 26, margin: '0 0 12px' }}>{trade.leaks[2].title}</h2>
        <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0, maxWidth: '58ch' }}>
          {trade.leaks[2].body}
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 14px' }}>{trade.website.heading}</h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          {trade.website.body}
        </p>
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)', background: 'var(--sg-raised)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 14px' }}>{trade.phone.heading}</h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          {trade.phone.body}
        </p>
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 14px' }}>{trade.followUp.heading}</h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
          {trade.followUp.body}
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 20px' }}>{trade.workflow.heading}</h2>
        <ol style={{ margin: 0, padding: '0 0 0 1.2em', maxWidth: '58ch', fontSize: 15.5, lineHeight: 1.7 }}>
          {trade.workflow.steps.map((s) => (
            <li key={s} style={{ marginBottom: 10 }}>
              {s}
            </li>
          ))}
        </ol>
      </section>

      <ProofSection type="process" heading="What gets installed — 72 business hours">
        <div className="sg-panel" style={{ maxWidth: 760 }}>
          {PROCESS_PROOF.launchChecklist.map(([title, body], i, arr) => (
            <div
              key={title}
              style={{
                padding: '16px 22px',
                borderBottom: i < arr.length - 1 ? '1px solid var(--sg-rule)' : undefined,
              }}
            >
              <strong style={{ fontWeight: 600 }}>{title}.</strong>{' '}
              <span style={{ color: 'var(--sg-muted)' }}>{body}</span>
            </div>
          ))}
        </div>
      </ProofSection>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 28, margin: '0 0 20px' }}>Pricing and deposit</h2>
        <PricingSnapshot location={`trade-${trade.slug}-pricing`} />
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 22, margin: '0 0 12px' }}>Related</h2>
        <p style={{ fontSize: 15, color: 'var(--sg-muted)', margin: '0 0 12px' }}>
          {trade.relatedProblems.map((p, i) => (
            <span key={p.href}>
              {i > 0 ? ' · ' : null}
              <Link href={p.href} style={{ color: 'var(--sg-ink)' }}>
                {p.label}
              </Link>
            </span>
          ))}
          {' · '}
          {CORE_TRADES.filter((t) => t.slug !== trade.slug).map((t, i) => (
            <span key={t.href}>
              {i > 0 ? ' · ' : null}
              <Link href={t.href} style={{ color: 'var(--sg-ink)' }}>
                {t.name}
              </Link>
            </span>
          ))}
        </p>
        <CtaPair location={`trade-${trade.slug}-mid`} />
      </section>

      <FaqSection items={trade.faqs} heading={`${trade.name} questions`} />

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
        <h2 style={{ fontSize: 'clamp(25px, 3vw, 34px)', margin: '0 0 14px', maxWidth: '22ch' }}>
          Ready to stop {trade.name.toLowerCase()} jobs leaking?
        </h2>
        <p style={{ fontSize: 15, opacity: 0.8, maxWidth: '48ch', margin: '0 0 24px' }}>{COPY.depositLine}</p>
        <CtaPair location={`trade-${trade.slug}-footer`} />
      </section>

      <FooterSite />
    </div>
  )
}
