import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { FixLeaksCta } from '@/components/marketing/fix-leaks-cta'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { GHOST_CARE_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  GHOST_CARE_OFFERS,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Ghost Care: $497/mo, $4,970/yr, Priority $97',
  description:
    '$497/month, no contract, cancel any month. $4,970/yr upfront. Optional Priority add-on $97/mo for 1-hour response during business hours. Phones and Google profile kept live.',
  path: '/ghost-care',
  absolute: true,
})

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Ghost Care', path: '/ghost-care' },
  ]),
  serviceSchema({
    name: 'Ghost Care',
    serviceType: 'Ongoing answering and Google Business Profile care for contractors',
    description:
      '$497/month, no contract, cancel any month. Optional $4,970/year upfront. Optional Priority add-on $97/mo for 1-hour response during business hours. The voice agent answers missed and after-hours calls and hands off by message to the assigned lead manager. Google Business Profile is managed, leaks are monitored, and you get a monthly leak report. No setup fee. Can be bought on its own.',
    url: '/ghost-care',
    offers: GHOST_CARE_OFFERS,
  }),
  faqPageSchema([...GHOST_CARE_FAQS])
)

export default function GhostCarePage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="care" />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Monthly · Ghost Care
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
          Ghost Care keeps the leaks closed every month.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          $497/month. No contract. Cancel any month. The voice agent answers missed and after-hours
          calls and hands off by message to the assigned lead manager. Your Google Business Profile
          is managed, leaks are monitored, and you get a monthly leak report. No setup fee. You can
          buy it on its own — the Ghost System install is not required.
        </p>
        <FixLeaksCta ctaId="ghost_care" style={{ padding: '16px 24px' }} />
      </section>

      <section className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 16px' }}>What you get every month</h2>
        <div style={{ fontSize: 15.5, lineHeight: 1.9, maxWidth: 560 }}>
          {[
            'Voice agent stays live — answers missed and after-hours calls, then hands off by message to the assigned lead manager',
            'Google Business Profile management',
            'Ongoing leak monitoring',
            'Monthly leak report',
          ].map((t) => (
            <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 10 }}>
              {t}
            </div>
          ))}
        </div>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderRight: '1.5px solid var(--sg-rule)' }}>
          <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 12px' }}>$4,970 / year upfront</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0, maxWidth: '46ch' }}>
            Same Ghost Care, paid once for the year. If monthly is $497, the year upfront is $4,970.
          </p>
        </div>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 26, lineHeight: 1.12, margin: '0 0 12px' }}>Priority add-on, $97/mo</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0, maxWidth: '46ch' }}>
            Optional. 1-hour response during business hours. Sits on top of Ghost Care — not a
            standalone plan.
          </p>
        </div>
      </section>

      <section className="sg-pad" style={{ paddingTop: 32, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <p style={{ fontSize: 15, margin: 0 }}>
          <Link href="/ghost-system" style={{ color: 'var(--sg-ink)' }}>
            Ghost System install →
          </Link>
          {' · '}
          <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
            Pricing →
          </Link>
        </p>
      </section>

      <FaqSection items={GHOST_CARE_FAQS} heading="Ghost Care questions" />
      <FooterSite />
    </div>
  )
}
