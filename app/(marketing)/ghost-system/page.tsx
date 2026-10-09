import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { FixLeaksCta } from '@/components/marketing/fix-leaks-cta'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { GHOST_SYSTEM_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Ghost System: Website + Phone Agent, Live in 72 Hours',
  description:
    '$4,997 one-time. A website you own, a phone agent that answers missed and after-hours calls and hands off by message to your lead manager, and Google Business Profile cleanup. Live in 72 business hours.',
  path: '/ghost-system',
  absolute: true,
})

const INCLUDED = [
  'Live lead-capture site ≤72 business hours',
  'Mobile-first forms → CRM · calendar-ready',
  'Voice agent on missed and after-hours calls, handed off by message to the assigned lead manager',
  'Google Business Profile cleanup',
  'Month 1 of Ghost Care included',
] as const

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Ghost System', path: '/ghost-system' },
  ]),
  serviceSchema({
    id: 'https://serviceghost.ai/#ghost-system',
    name: 'Ghost System',
    serviceType: 'Website and call answering installation for contractors',
    description:
      'A done-for-you job-capture install for high-ticket trades: a lead-capture website you own, a voice agent that answers missed and after-hours calls and hands off by message to the assigned lead manager, and Google Business Profile cleanup. Live in 72 business hours. Month one of Ghost Care included.',
    url: '/ghost-system',
    offers: [
      {
        name: 'Ghost System',
        description:
          'Lead-capture website you own + voice agent that answers missed and after-hours calls and hands off by message to the assigned lead manager + Google Business Profile cleanup. Live in 72 business hours or we work free until it is. Includes month 1 of Ghost Care.',
        price: '4997',
        url: '/ghost-system',
      },
    ],
  }),
  faqPageSchema([...GHOST_SYSTEM_FAQS])
)

export default function GhostSystemPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="pricing" />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Flagship · Ghost System
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '22ch',
          }}
        >
          Ghost System: your site, your phones, and your Google profile, fixed in 72 business hours.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          The Ghost System is Service Ghost&apos;s done-for-you install for high-ticket trades: a
          mobile-first lead-capture website you own, a voice agent that answers missed and
          after-hours calls and hands off by message to the assigned lead manager, and a fixed
          Google Business Profile. One payment:{' '}
          <strong style={{ fontWeight: 600, color: 'var(--sg-ink)' }}>$4,997</strong>. Live in 72
          business hours. Month one of Ghost Care is included.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <FixLeaksCta ctaId="ghost_system_hero" style={{ padding: '16px 24px' }} />
          <Link href="/assessment" className="sg-btn sg-btn-ghost" style={{ padding: '16px 24px' }}>
            Get Job Leak Scorecard
          </Link>
        </div>
      </section>

      <section className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, borderRight: '1.5px solid var(--sg-rule)' }}>
          <h2 style={{ fontSize: 28, lineHeight: 1.12, margin: '0 0 20px' }}>What&apos;s included</h2>
          <div style={{ fontSize: 15, lineHeight: 1.9 }}>
            {INCLUDED.map((t) => (
              <div key={t} style={{ borderTop: '1px solid var(--sg-rule)', paddingTop: 10 }}>
                {t}
              </div>
            ))}
          </div>
        </div>
        <div id="ghost-care" className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 28, lineHeight: 1.12, margin: '0 0 20px' }}>
            After launch: Ghost Care, $497/mo
          </h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px' }}>
            Optional after month one. $497/mo, or $4,970/yr upfront. Optional Priority add-on $97/mo
            for 1-hour response during business hours. The voice agent stays live, your Google
            Business Profile is managed, leaks are monitored, and you get a monthly leak report.
            Cancel any month. No setup fee. You can also buy Ghost Care on its own.
          </p>
          <p style={{ margin: 0, fontSize: 14 }}>
            <Link href="/ghost-care" style={{ color: 'var(--sg-ink)' }}>
              See Ghost Care →
            </Link>
            {' · '}
            <Link href="/how-it-works" style={{ color: 'var(--sg-ink)' }}>
              How it works →
            </Link>
            {' · '}
            <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
              Full pricing →
            </Link>
          </p>
        </div>
      </section>

      <FaqSection items={GHOST_SYSTEM_FAQS} heading="Ghost System questions" />

      <section
        className="sg-pad"
        style={{
          paddingTop: 52,
          paddingBottom: 52,
          borderBottom: '1.5px solid var(--sg-ink)',
          background: 'var(--sg-ink)',
          color: 'var(--sg-paper)',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 'clamp(25px, 3vw, 34px)',
            lineHeight: 1.1,
            marginBottom: 14,
            maxWidth: '22ch',
          }}
        >
          Ready when the week still has capacity.
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.6, opacity: 0.8, maxWidth: '48ch', margin: '0 0 24px' }}>
          Four installs a week, max. 50% non-refundable deposit to start; site live in ≤72 business
          hours or we work free until it is.
        </p>
        <FixLeaksCta
          ctaId="ghost_system_bottom"
          className="sg-btn sg-btn-primary"
          style={{ padding: '16px 24px', display: 'inline-block' }}
        />
      </section>

      <FooterSite />
    </div>
  )
}
