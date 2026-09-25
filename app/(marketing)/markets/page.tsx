import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema, organizationSchema } from '@/lib/seo/jsonld'
import { MARKETS, marketsByState } from '@/lib/seo/pseo/markets'
import { OFFER } from '@/lib/commerce/offer'

export const metadata = pageMetadata({
  title: 'Job Capture markets',
  description:
    `Job Capture for home-service contractors across the US. Explore local market guides, get missed-call coverage, and start with a free ${OFFER.scorecard.publicName}.`,
  path: '/markets',
})

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Markets', path: '/markets' },
  ])
)

export default function MarketsHubPage() {
  const byState = marketsByState()
  const states = Object.keys(byState).sort((a, b) => {
    const order = ['Florida', 'California', 'Texas', 'North Carolina', 'Tennessee', 'Alabama', 'Oklahoma', 'Idaho']
    return (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b))
  })

  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Markets · Job Capture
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
          Where does Service Ghost work?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          We serve home-service contractors across the US. These {MARKETS.length} local guides are a starting point,
          not a limit on coverage. Get a lead-capture website and phone coverage, wherever your business operates
          in the US. Start with a free {OFFER.scorecard.publicName}.
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        {states.map((state) => (
          <div key={state} style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 22, lineHeight: 1.2, margin: '0 0 14px' }}>{state}</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {byState[state].map((m) => (
                <li
                  key={m.slug}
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
                  <Link href={`/markets/${m.slug}`} style={{ color: 'var(--sg-ink)', fontSize: 17, fontWeight: 500 }}>
                    {m.name}
                  </Link>
                  <span style={{ fontSize: 14, color: 'var(--sg-muted)', maxWidth: '48ch' }}>{m.growthAngle}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p style={{ fontSize: 15, color: 'var(--sg-muted)', margin: '8px 0 0' }}>
          Looking by trade instead?{' '}
          <Link href="/for" style={{ color: 'var(--sg-ink)' }}>
            Browse trades →
          </Link>
        </p>
      </section>

      <FooterSite tagline="Growth metros · same Job Capture install." />
    </div>
  )
}
