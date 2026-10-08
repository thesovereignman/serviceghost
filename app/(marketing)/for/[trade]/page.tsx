import Link from 'next/link'
import { notFound } from 'next/navigation'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  breadcrumbSchema,
  faqPageSchema,
  FLAGSHIP_OFFERS,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'
import { MARKETS } from '@/lib/seo/pseo/markets'
import { getTrade, TRADES, type Trade } from '@/lib/seo/pseo/trades'

export const dynamicParams = false

type Params = { trade: string }

export function generateStaticParams(): Params[] {
  return TRADES.map((t) => ({ trade: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { trade: slug } = await params
  const trade = getTrade(slug)
  if (!trade) return {}
  return pageMetadata({
    title: `Ghost System for ${trade.name}`,
    description: `Stop missed after-hours calls for ${trade.headlineNoun}. Ghost System: $4,997 setup + $500/month. Lead-capture website you own, voice agent on the phones, GBP management. Free Job Leak Score to start.`,
    path: `/for/${trade.slug}`,
  })
}

function relatedMarkets(trade: Trade) {
  return MARKETS.filter((m) => m.priorityTradeSlugs.includes(trade.slug)).slice(0, 6)
}

export default async function TradePage({ params }: { params: Promise<Params> }) {
  const { trade: slug } = await params
  const trade = getTrade(slug)
  if (!trade) notFound()

  const markets = relatedMarkets(trade)
  const path = `/for/${trade.slug}`
  const jsonLd = graphSchema(
    organizationSchema(),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Trades', path: '/for' },
      { name: trade.name, path },
    ]),
    serviceSchema({
      name: `Ghost System for ${trade.name}`,
      description: `DFY job capture for ${trade.headlineNoun}: live lead-capture site plus missed-call and after-hours booking so jobs don’t die in voicemail.`,
      url: path,
      offers: FLAGSHIP_OFFERS,
      areaServed: ['United States'],
    }),
    faqPageSchema(trade.faqs)
  )

  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          {trade.name} · Ghost System
        </div>
        <h1
          style={{
            fontSize: 'clamp(36px, 5vw, 54px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '18ch',
          }}
        >
          How do {trade.headlineNoun} stop leaking jobs after hours?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          Job Capture for {trade.headlineNoun} installs a mobile lead-capture website{' '}
          <strong style={{ fontWeight: 600, color: 'var(--sg-ink)' }}>you own</strong> voice agent on the phones (missed calls, after-hours, estimate follow-up), and GBP management.
          and after-hours calls so jobs book while you stay on the tools. {trade.urgency} Start with a free Job Leak
          Scorecard — never a cold “audit.”
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link href="/#scan" className="sg-btn sg-btn-primary" style={{ padding: '16px 24px' }}>
            Get Job Leak Score
          </Link>
          <Link href="/book" className="sg-btn sg-btn-ghost" style={{ padding: '16px 24px' }}>
            Book Launch Call
          </Link>
        </div>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderRight: '1.5px solid var(--sg-rule)' }}>
          <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 20px' }}>Where {trade.plural} leak jobs</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15.5, lineHeight: 1.7, color: 'var(--sg-muted)' }}>
            {trade.leakExamples.map((ex) => (
              <li key={ex} style={{ marginBottom: 10 }}>
                {ex}
              </li>
            ))}
          </ul>
        </div>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 20px' }}>What owners search</h2>
          <p style={{ fontSize: 14, color: 'var(--sg-muted)', margin: '0 0 14px' }}>
            Intent we target for {trade.name.toLowerCase()} (not paid claims — search language):
          </p>
          <div style={{ fontSize: 15, lineHeight: 1.85 }}>
            {[...trade.primaryKeywords.slice(0, 3), ...trade.secondaryKeywords.slice(0, 2)].map((kw) => (
              <div key={kw} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {kw}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 16px' }}>The offer</h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 20px' }}>
          Ghost System is <strong style={{ color: 'var(--sg-ink)', fontWeight: 600 }}>$4,997 setup + $500/month</strong>. 
          Setup: lead-capture website you own, voice agent on the phones, GBP cleanup — live in 72 business hours. 
          Monthly: voice agent stays live, GBP management, leak monitoring, monthly report. Cancel the monthly anytime. 
          Start with a free Job Leak Score.
        </p>
        <p style={{ fontSize: 15, margin: 0 }}>
          <Link href="/how-it-works" style={{ color: 'var(--sg-ink)' }}>
            How it works →
          </Link>
          {' · '}
          <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
            Pricing →
          </Link>
          {' · '}
          <Link href="/for" style={{ color: 'var(--sg-ink)' }}>
            All trades →
          </Link>
        </p>
      </section>

      {markets.length > 0 ? (
        <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 40, borderBottom: '1.5px solid var(--sg-ink)' }}>
          <h2 style={{ fontSize: 22, margin: '0 0 16px' }}>Priority markets for {trade.name.toLowerCase()}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 18px' }}>
            {markets.map((m) => (
              <Link key={m.slug} href={`/markets/${m.slug}`} style={{ color: 'var(--sg-ink)', fontSize: 15 }}>
                {m.name}, {m.stateCode}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <FaqSection heading={`${trade.name} questions`} items={trade.faqs} />
      <FooterSite tagline={`${trade.name} · score the leak before you buy.`} />
    </div>
  )
}
