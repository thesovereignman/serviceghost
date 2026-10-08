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
import { getMarket, MARKETS, marketFaqs, type Market } from '@/lib/seo/pseo/markets'
import { getTrade, type Trade } from '@/lib/seo/pseo/trades'

export const dynamicParams = false

type Params = { metro: string }

export function generateStaticParams(): Params[] {
  return MARKETS.map((m) => ({ metro: m.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { metro: slug } = await params
  const market = getMarket(slug)
  if (!market) return {}
  return pageMetadata({
    title: `Ghost System in ${market.name}, ${market.stateCode}`,
    description: `Missed-call and mobile lead capture for home-service contractors in ${market.region}. Ghost System: $4,997 setup + $500/month. Lead-capture website, voice agent, GBP management. Free Job Leak Score.`,
    path: `/markets/${market.slug}`,
  })
}

function priorityTrades(market: Market): Trade[] {
  return market.priorityTradeSlugs
    .map((slug) => getTrade(slug))
    .filter((t): t is Trade => Boolean(t))
}

export default async function MarketPage({ params }: { params: Promise<Params> }) {
  const { metro: slug } = await params
  const market = getMarket(slug)
  if (!market) notFound()

  const trades = priorityTrades(market)
  const faqs = marketFaqs(market)
  const path = `/markets/${market.slug}`
  const areaServed = [market.name, ...market.hotspots.slice(0, 4)]

  const jsonLd = graphSchema(
    organizationSchema(),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Markets', path: '/markets' },
      { name: `${market.name}, ${market.stateCode}`, path },
    ]),
    serviceSchema({
      name: `Ghost System — ${market.name}`,
      description: `DFY AI marketing system for money trades in ${market.region}: lead-capture website you own, voice agent on the phones, and GBP management. Setup $4,997 + monthly service $500.`,
      url: path,
      offers: FLAGSHIP_OFFERS,
      areaServed,
    }),
    faqPageSchema(faqs)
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
          {market.region} · {market.stateCode}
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
          How do {market.name} contractors stop missed after-hours jobs?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          In {market.region}, Ghost System installs a lead-capture website you own, voice agent on the phones 
          (missed calls, after-hours, estimate follow-up), and GBP management. {market.growthAngle} $4,997 setup + $500/month. 
          Start with a free Job Leak Score.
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
          <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 16px' }}>Focus cities & corridors</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: 'var(--sg-muted)', margin: '0 0 16px' }}>
            Not fake customer lists — growth pockets we prioritize for outbound and content:
          </p>
          <div style={{ fontSize: 16, lineHeight: 1.9 }}>
            {market.hotspots.map((h) => (
              <div key={h} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {h}
              </div>
            ))}
          </div>
        </div>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 16px' }}>Search intent here</h2>
          <div style={{ fontSize: 15, lineHeight: 1.85 }}>
            {[...market.primaryKeywords, ...market.secondaryKeywords.slice(0, 2)].map((kw) => (
              <div key={kw} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 8 }}>
                {kw}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 16px' }}>Priority trades in {market.name}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 18px', marginBottom: 24 }}>
          {trades.map((t) => (
            <Link key={t.slug} href={`/for/${t.slug}`} style={{ color: 'var(--sg-ink)', fontSize: 15 }}>
              {t.name}
            </Link>
          ))}
        </div>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          Ghost System is <strong style={{ color: 'var(--sg-ink)', fontWeight: 600 }}>$4,997 setup + $500/month</strong>. 
          Setup: lead-capture website you own, voice agent on the phones, GBP cleanup — live in 72 business hours. 
          Monthly: voice agent stays live, GBP management, leak monitoring, monthly report. Start with a free Job Leak Score.
        </p>
        <p style={{ fontSize: 15, margin: '20px 0 0' }}>
          <Link href="/for" style={{ color: 'var(--sg-ink)' }}>
            All trades →
          </Link>
          {' · '}
          <Link href="/markets" style={{ color: 'var(--sg-ink)' }}>
            All markets →
          </Link>
          {' · '}
          <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
            Pricing →
          </Link>
        </p>
      </section>

      <FaqSection heading={`${market.name} questions`} items={faqs} />
      <FooterSite tagline={`${market.name}, ${market.stateCode} · score the leak first.`} />
    </div>
  )
}
