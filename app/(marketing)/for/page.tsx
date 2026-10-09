import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema, itemListSchema } from '@/lib/seo/jsonld'
import { TRADES, tradesByTier } from '@/lib/seo/pseo/trades'

export const metadata = pageMetadata({
  title: 'Trades We Serve: Home and Commercial Contractors',
  description:
    'Roofing, HVAC, plumbing, electrical, restoration, garage doors, and 17 more trades. Same leak: missed calls, after-hours calls, and dispatch.',
  path: '/for',
  absolute: true,
})

const TIER_LABEL: Record<string, string> = {
  core: 'Core money trades',
  A: 'After-hours & emergency-heavy',
  B: 'Capture & follow-up adjacent',
}

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Trades', path: '/for' },
  ]),
  itemListSchema({
    name: 'Trades Service Ghost serves',
    items: TRADES.map((t) => ({ name: t.name, url: `/for/${t.slug}` })),
  })
)

function TradeList({ tier }: { tier: 'core' | 'A' | 'B' }) {
  const trades = tradesByTier(tier)
  return (
    <div style={{ marginBottom: 40 }}>
      <h2 style={{ fontSize: 22, lineHeight: 1.2, margin: '0 0 16px' }}>{TIER_LABEL[tier]}</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 0 }}>
        {trades.map((t) => (
          <li
            key={t.slug}
            style={{
              borderTop: '1px solid var(--sg-rule)',
              padding: '14px 0',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 20px',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            <Link href={`/for/${t.slug}`} style={{ color: 'var(--sg-ink)', fontSize: 17, fontWeight: 500 }}>
              {t.name}
            </Link>
            <span style={{ fontSize: 14, color: 'var(--sg-muted)', maxWidth: '42ch' }}>
              {t.primaryKeywords[0]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ForTradesHubPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Trades · Ghost System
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
          If you service homes or buildings, your calls leak the same way.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          Service Ghost builds the Ghost System for owner-ops where missed and after-hours calls leak revenue —{' '}
          {TRADES.length} trade pages below. Same offer everywhere: a website you own plus phone coverage, starting
          with a free Job Leak Scorecard.
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <TradeList tier="core" />
        <TradeList tier="A" />
        <TradeList tier="B" />
        <p style={{ fontSize: 15, color: 'var(--sg-muted)', margin: '8px 0 0' }}>
          Expanding into a growth metro?{' '}
          <Link href="/markets" style={{ color: 'var(--sg-ink)' }}>
            See markets →
          </Link>
        </p>
      </section>

      <FooterSite tagline="Your business. Your data. Score the leak first." />
    </div>
  )
}
