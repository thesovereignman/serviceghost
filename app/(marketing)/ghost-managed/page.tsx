import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { FixLeaksCta } from '@/components/marketing/fix-leaks-cta'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { GHOST_MANAGED_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Ghost Managed: Phones and Google Profile, $497/mo',
  description:
    '$497/month, cancel any month. The phone agent stays live, your Google Business Profile is managed, leaks are monitored, and you get a monthly leak report.',
  path: '/ghost-managed',
  absolute: true,
})

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Ghost Managed', path: '/ghost-managed' },
  ]),
  serviceSchema({
    name: 'Ghost Managed',
    serviceType: 'Managed answering and Google Business Profile for contractors',
    description:
      '$497/month, cancel any month. The voice agent stays live, your Google Business Profile is managed, leaks are monitored, and you get a monthly leak report. No setup fee. Can be bought on its own.',
    url: '/ghost-managed',
    offers: [
      {
        name: 'Ghost Managed',
        description:
          'Voice agent, Google Business Profile management, leak monitoring, monthly leak report. Cancel any month.',
        price: '497',
        url: '/ghost-managed',
        unit: 'MON',
      },
    ],
  }),
  faqPageSchema([...GHOST_MANAGED_FAQS])
)

export default function GhostManagedPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="pricing" />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Monthly · Ghost Managed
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
          Ghost Managed keeps the leaks closed every month.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          $497/month. The voice agent stays live, your Google Business Profile is managed, leaks are
          monitored, and you get a monthly leak report. Cancel any month. No setup fee. You can buy
          it on its own — the Ghost System install is not required.
        </p>
        <FixLeaksCta ctaId="ghost_managed" style={{ padding: '16px 24px' }} />
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 16px' }}>What you get every month</h2>
        <div style={{ fontSize: 15.5, lineHeight: 1.9, maxWidth: 560 }}>
          {[
            'Voice agent stays live',
            'Google Business Profile management',
            'Ongoing leak monitoring',
            'Monthly leak report',
          ].map((t) => (
            <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 10 }}>
              {t}
            </div>
          ))}
        </div>
        <p style={{ fontSize: 15, margin: '24px 0 0' }}>
          <Link href="/ghost-system" style={{ color: 'var(--sg-ink)' }}>
            Ghost System install →
          </Link>
          {' · '}
          <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
            Pricing →
          </Link>
        </p>
      </section>

      <FaqSection items={GHOST_MANAGED_FAQS} heading="Ghost Managed questions" />
      <FooterSite />
    </div>
  )
}
