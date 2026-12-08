import Image from 'next/image'
import Link from 'next/link'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema, itemListSchema } from '@/lib/seo/jsonld'
import { TRADES, tradesByTier } from '@/lib/seo/pseo/trades'
import { getTradeV2 } from '@/lib/seo/pseo/trade-v2'
import h from './hub.module.css'

export const metadata = pageMetadata({
  title: 'Trades We Serve: Home and Commercial Contractors',
  description:
    'Roofing, HVAC, plumbing, electrical, restoration, garage doors, and 17 more trades. Same leak: missed calls, after-hours calls, and dispatch.',
  path: '/for',
  absolute: true,
})

const TIER_LABEL: Record<string, string> = {
  core: 'Core money trades',
  A: 'After-hours and emergency-heavy',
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
    <div style={{ marginBottom: 48 }}>
      <h2 style={{ fontSize: 22, lineHeight: 1.2, margin: '0 0 16px' }}>{TIER_LABEL[tier]}</h2>
      <ul className={h.grid}>
        {trades.map((t) => {
          const v2 = getTradeV2(t.slug)
          return (
            <li key={t.slug}>
              <Link prefetch={false} href={`/for/${t.slug}`} className={h.card}>
                {v2 ? (
                  <span className={h.ph}>
                    <Image
                      src={v2.hero.src.replace('-hero.jpg', '-thumb.jpg')}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width: 680px) 50vw, (max-width: 1100px) 33vw, 280px"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                ) : null}
                <span className={h.name}>{t.name}</span>
                {v2 ? <span className={h.kw}>{v2.callTypes[0].examples}</span> : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default function ForTradesHubPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />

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
          Service Ghost builds the Ghost System for owner-operators whose missed and after-hours calls leak
          jobs. Pick your trade below. Same offer for every trade: a website you own plus phone coverage, starting
          with a free Job Leak Score.
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <TradeList tier="core" />
        <TradeList tier="A" />
        <TradeList tier="B" />
        <p style={{ fontSize: 16, color: 'var(--sg-muted)', margin: '8px 0 0' }}>
          Expanding into a growth metro?{' '}
          <Link prefetch={false} href="/markets" className="tap-row" style={{ color: 'var(--sg-ink)' }}>
            See markets
          </Link>
        </p>
      </section>
    </div>
  )
}
