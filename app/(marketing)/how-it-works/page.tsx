import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { HOW_IT_WORKS_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'How Ghost System works',
  description:
    'Get your free Job Leak Score, book a Launch Call, and go live in 72 hours — Ghost System for high-ticket trades.',
  path: '/how-it-works',
})

const STEPS = [
  {
    n: '01',
    title: 'Get your free Job Leak Score',
    body: 'Start with a free scan showing your Maps rank vs competitors, whether AI assistants recommend you, review health, and after-hours coverage. Human-reviewed, back within a day.',
  },
  {
    n: '02',
    title: 'Book a Launch Call',
    body: '15-20 minutes. We walk through your leak map and book Ghost System if you want it fixed: $4,997 setup + $500/month.',
  },
  {
    n: '03',
    title: 'Ghost System goes live in 72 hours',
    body: 'Lead-capture website you own, voice agent on the phones (missed calls, after-hours, estimate follow-up), and Google Business Profile cleanup. Live in 72 business hours or we work free until it is.',
  },
] as const

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'How it works', path: '/how-it-works' },
  ]),
  faqPageSchema([...HOW_IT_WORKS_FAQS])
)

export default function HowItWorksPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          How it works — three steps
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
          How does Ghost System work?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          Get your free Job Leak Score, book a Launch Call if you want it fixed, then Ghost System goes live in 72 hours — website, voice agent, and GBP management for high-ticket trades.
        </p>
      </section>

      <section style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
        {STEPS.map((step, i) => (
          <div
            key={step.n}
            className="sg-pad"
            style={{
              paddingTop: 40,
              paddingBottom: 40,
              borderBottom: i < STEPS.length - 1 ? '1px solid var(--sg-rule)' : undefined,
              display: 'grid',
              gridTemplateColumns: 'minmax(72px, 100px) 1fr',
              gap: 24,
              alignItems: 'start',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 13,
                letterSpacing: '0.1em',
                color: 'var(--sg-madder)',
              }}
            >
              {step.n}
            </div>
            <div>
              <h2 style={{ fontSize: 26, lineHeight: 1.15, margin: '0 0 12px' }}>{step.title}</h2>
              <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0, maxWidth: '58ch' }}>
                {step.body}
              </p>
            </div>
          </div>
        ))}
      </section>

      <FaqSection items={HOW_IT_WORKS_FAQS} heading="Straight answers" />

      <section
        className="sg-pad"
        style={{
          paddingTop: 48,
          paddingBottom: 48,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <p style={{ margin: 0, fontSize: 15, color: 'var(--sg-muted)', maxWidth: '42ch' }}>
          Next: get the free Job Leak Score, or skip straight to a Launch Call.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link href="/#scan" className="sg-btn sg-btn-ghost" style={{ padding: '14px 22px' }}>
            Get Job Leak Score
          </Link>
          <Link href="/book" className="sg-btn sg-btn-primary" style={{ padding: '14px 22px' }}>
            Book Launch Call
          </Link>
        </div>
      </section>

      <FooterSite />
    </div>
  )
}
