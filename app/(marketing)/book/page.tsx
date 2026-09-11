import Link from 'next/link'
import { FooterLanding } from '@/components/marketing/footer'
import { LaunchCallEmbed } from '@/components/marketing/launch-call-embed'
import { NavLanding } from '@/components/marketing/nav'
import { COPY, MONEY, ROUTES } from '@/lib/commerce/offer'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Book a Launch Call',
  description: `15–20 minute Launch Call for Job Capture Launch (${MONEY.jobCapture}, ${MONEY.deposit} to start). Roofing, HVAC, plumbing, and electrical owners across the US.`,
  path: ROUTES.book,
})

export default function BookPage() {
  return (
    <div className="sg-rail">
      <NavLanding />
      <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div style={{ maxWidth: 720 }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Launch Call
          </div>
          <h1
            style={{
              fontSize: 'clamp(36px, 5vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 16px',
            }}
          >
            Book a Launch Call
          </h1>
          <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 12, maxWidth: 520 }}>
            15–20 minutes. Default path: Job Capture Launch. {COPY.nearCta}.
          </p>
          <p style={{ fontSize: 15, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
            {COPY.depositLine}
          </p>
          <LaunchCallEmbed />
          <p style={{ marginTop: 8, fontSize: 13, color: 'var(--sg-muted)' }}>
            Prefer the free wedge first?{' '}
            <Link href={ROUTES.scorecard} style={{ color: 'var(--sg-madder)' }}>
              Get Job Leak Scorecard
            </Link>
            {' · '}
            <Link href={ROUTES.pricing} style={{ color: 'var(--sg-madder)' }}>
              Pricing
            </Link>
          </p>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
