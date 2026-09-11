import Link from 'next/link'
import { CtaPair } from '@/components/marketing/cta'
import { FooterSite } from '@/components/marketing/footer'
import { NavSite } from '@/components/marketing/nav'
import { JsonLd } from '@/components/seo/JsonLd'
import { COPY, CORE_PROBLEMS, CORE_TRADES, ROUTES } from '@/lib/commerce/offer'
import { TRADES } from '@/lib/marketing/trades'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema, organizationSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Trades — roofing, HVAC, plumbing, electrical',
  description:
    'Job Capture for owner-operated roofing, HVAC, plumbing, and electrical companies across the US. Missed calls become booked jobs.',
  path: ROUTES.trades,
})

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: ROUTES.home },
    { name: 'Trades', path: ROUTES.trades },
  ])
)

export default function TradesPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="trades" />
      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Core trades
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
          Built for four money trades.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          {COPY.geography} Adjacent trades can wait until these four are proven.
        </p>
        <CtaPair location="trades-index-hero" />
      </section>
      <section>
        {CORE_TRADES.map((t, i) => {
          const content = TRADES[t.slug]
          return (
            <Link
              key={t.href}
              href={t.href}
              className="sg-pad"
              style={{
                display: 'block',
                paddingTop: 36,
                paddingBottom: 36,
                borderBottom: '1.5px solid var(--sg-ink)',
                color: 'inherit',
                textDecoration: 'none',
                background: i % 2 ? 'var(--sg-raised)' : undefined,
              }}
            >
              <h2 style={{ fontSize: 28, margin: '0 0 10px' }}>{content.name}</h2>
              <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '58ch', margin: 0 }}>
                {content.intro}
              </p>
            </Link>
          )
        })}
      </section>
      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 22, margin: '0 0 12px' }}>Problem pages</h2>
        <p style={{ fontSize: 15, color: 'var(--sg-muted)' }}>
          {CORE_PROBLEMS.map((p, i) => (
            <span key={p.href}>
              {i > 0 ? ' · ' : null}
              <Link href={p.href} style={{ color: 'var(--sg-ink)' }}>
                {p.name}
              </Link>
            </span>
          ))}
        </p>
      </section>
      <FooterSite />
    </div>
  )
}
