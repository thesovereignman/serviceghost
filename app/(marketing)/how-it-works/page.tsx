import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { HOW_IT_WORKS_FAQS } from '@/lib/seo/faqs'
import { FixLeaksCta } from '@/components/marketing/fix-leaks-cta'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'How Service Ghost Works: Score, Call, Live in 72 Hours',
  description:
    "Get your free Job Leak Score, talk to Jason for 15 minutes, go live in 72 business hours, then keep it running. Here's what happens to every call you miss.",
  path: '/how-it-works',
  absolute: true,
})

const STEPS = [
  {
    n: '01',
    title: 'Score the leak',
    body: 'Start with a free Job Leak Scorecard: your Job Leak Score and top 3 leaks, in owner language — jobs and calls, not SEO scores.',
  },
  {
    n: '02',
    title: 'Talk to Jason for 15 minutes',
    body: 'Answer a few quick questions, then book a free 15-minute call. Jason shows you where jobs leak and what to fix first. No obligation.',
  },
  {
    n: '03',
    title: 'Go live in 72 business hours',
    body: 'We install the Ghost System: your lead-capture website, the voice agent, and Google Business Profile cleanup. Live on the agreed domain or temp subdomain in 72 business hours — or we work free until it is.',
  },
  {
    n: '04',
    title: 'Ghost Care keeps it running',
    body: '$497/mo or $4,970/yr upfront: the voice agent stays live (answers missed and after-hours calls and hands off by message to the assigned lead manager), your Google Business Profile is managed, leaks are monitored, and you get a monthly leak report. Optional Priority add-on $97/mo. Cancel any month. No setup fee.',
  },
] as const

const jsonLd = graphSchema(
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
          How it works · four steps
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
          How missed calls get answered, in four steps.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          Service Ghost installs the Ghost System for high-ticket trades: diagnose the leak, launch a lead-capture website you own with a voice agent that answers missed and after-hours calls and hands off by message to the assigned lead manager, live within 72 business hours, then Ghost Care keeps it running.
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
          Next: talk to Jason for 15 minutes (free, no obligation), or start with the free Job Leak Scorecard.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <FixLeaksCta ctaId="how_it_works" style={{ padding: '14px 22px' }} />
          <Link href="/assessment" className="sg-btn sg-btn-ghost" style={{ padding: '14px 22px' }}>
            Free Scorecard
          </Link>
        </div>
      </section>

      <FooterSite />
    </div>
  )
}
