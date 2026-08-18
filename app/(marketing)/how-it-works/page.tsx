import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { WorksWithNote } from '@/components/marketing/works-with-note'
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
  title: 'How it works',
  description:
    'Score the leak, pick the path, go live in 72 business hours, then cover phones — Job Capture for roofing, HVAC, plumbing, and electrical.',
  path: '/how-it-works',
})

const STEPS = [
  {
    n: '01',
    title: 'Score the leak',
    body: 'Start with a free Job Leak Assessment (Scorecard on cold). We map site and phone gaps in owner language — jobs and calls, not SEO scores.',
  },
  {
    n: '02',
    title: 'Pick the path',
    body: 'Book a Launch Call. Choose Job Capture Launch ($4,997), Website Launch ($1,997), or Ghost Agent — C is the default when the site is the leak.',
  },
  {
    n: '03',
    title: 'Go live in 72 business hours',
    body: 'We install a proven capture site, wired to your CRM and calendar. Live on the agreed domain or temp subdomain in 72 business hours — or we work free until it is.',
  },
  {
    n: '04',
    title: 'Cover phones + optimize',
    body: 'Missed calls, after-hours, and estimate follow-up route to a booking agent wired to the same CRM. You stay on the tools; jobs book into the calendar.',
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
          How does Service Ghost work?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: 0 }}>
          Service Ghost is DFY job capture for money trades: diagnose the leak, install a live capture site
          within 72 business hours, then put a Ghost on the phones so missed calls become booked jobs.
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

      <section className="sg-pad" style={{ paddingTop: 40, paddingBottom: 8 }}>
        <WorksWithNote />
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
          Next: get the free Assessment, or skip to a Launch Call if you already know the leak.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link href="/assessment" className="sg-btn sg-btn-ghost" style={{ padding: '14px 22px' }}>
            Free Assessment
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
