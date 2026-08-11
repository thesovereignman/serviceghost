import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { pageMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumbSchema, graphSchema, organizationSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Grow Moringa — Kendrick Henry',
  description:
    "Kendrick Henry tripled Grow Moringa's annual revenue with email, SMS, and better VSLs — no new hires.",
  path: '/work/grow-moringa',
})

const workJsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Work', path: '/work/grow-moringa' },
    { name: 'Grow Moringa', path: '/work/grow-moringa' },
  ])
)

export default function GrowMoringaPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={workJsonLd} />
      <NavSite active="work" />

      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Case study · one client, named
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 22px',
            maxWidth: '22ch',
          }}
        >
          Kendrick Henry tripled Grow Moringa&apos;s annual revenue.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 28px' }}>
          Email and SMS automations, plus better video sales letters on social. No new hires, no ad budget
          experiment — the existing audience, worked properly.
        </p>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 22,
            paddingTop: 18,
            borderTop: '1px solid var(--sg-rule)',
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
          }}
        >
          <span>growmoringa.com</span>
          <span>Levers · email · SMS · VSL</span>
          <span>3× annual revenue</span>
        </div>
      </section>

      <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <p style={{ fontSize: 15, color: 'var(--sg-muted)', maxWidth: '56ch', margin: '0 0 24px' }}>
          This is the only case study that ships on the site. Naming Grow Moringa and Kendrick Henry publicly is
          cleared. No invented logos, no “600+ SMBs.”
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link href="/assessment" className="sg-btn sg-btn-primary" style={{ padding: '14px 22px' }}>
            Get Assessment
          </Link>
          <Link href="/pricing" className="sg-btn sg-btn-ghost" style={{ padding: '14px 22px' }}>
            See pricing
          </Link>
        </div>
      </section>

      <FooterSite />
    </div>
  )
}
