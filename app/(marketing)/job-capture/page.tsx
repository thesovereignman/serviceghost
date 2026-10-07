import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { FaqSection } from '@/components/marketing/faq-section'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { JOB_CAPTURE_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Job Capture Launch',
  description:
    'Job Capture Launch $4,997 — live lead-capture website you own plus Ghost on the phones in 72 business hours for high-ticket trades and home services.',
  path: '/job-capture',
})

const INCLUDED = [
  'Live lead-capture site ≤72 business hours',
  'Mobile-first forms → CRM · calendar-ready',
  'Missed-call / after-hours path',
  'Estimate follow-up that books',
  'Google Business Profile cleanup',
  'Month 1 Ghost Agent included',
] as const

const jsonLd = graphSchema(
  organizationSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Job Capture', path: '/job-capture' },
  ]),
  serviceSchema({
    name: 'Job Capture Launch',
    description:
      'Live lead-capture website you own plus Ghost phone coverage and month 1 — for high-ticket trades and home services.',
    url: '/job-capture',
    offers: [
      {
        name: 'Job Capture Launch',
        description:
          'Live lead-capture website you own + Ghost on the phones + month 1. Live in 72 business hours.',
        price: '4997',
        url: '/job-capture',
      },
    ],
  }),
  faqPageSchema([...JOB_CAPTURE_FAQS])
)

export default function JobCapturePage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <JsonLd data={jsonLd} />
      <NavSite active="pricing" />

      <section
        className="sg-pad"
        style={{ paddingTop: 68, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Flagship · Job Capture Launch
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
          What is Job Capture?
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '54ch', margin: '0 0 28px' }}>
          Job Capture is Service Ghost&apos;s flagship for money trades: a mobile-first lead-capture website{' '}
          <strong style={{ fontWeight: 600, color: 'var(--sg-ink)' }}>you own</strong> plus a Ghost on
          missed and after-hours calls — so jobs book while owners stay on the tools. One payment:{' '}
          <strong style={{ fontWeight: 600, color: 'var(--sg-ink)' }}>$4,997</strong>. Live in 72 business hours.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link href="/book" className="sg-btn sg-btn-primary" style={{ padding: '16px 24px' }}>
            Book Job Capture
          </Link>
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
        <div className="sg-pad" style={{ paddingTop: 48, paddingBottom: 48, background: 'var(--sg-raised)' }}>
          <h2 style={{ fontSize: 28, lineHeight: 1.12, margin: '0 0 20px' }}>Who it&apos;s for</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 16px' }}>
            High-ticket trades and home services — roofing, HVAC, plumbing, electrical, and 19 more —
            across the US — when the leak is a weak capture site <em>and</em> uncovered phones.
          </p>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>
            Not an SEO agency, not a seat-fee SaaS, not a chatbot widget. You own the account and data; we install capture and
            phone coverage.
          </p>
          <p style={{ marginTop: 24, fontSize: 14 }}>
            <Link href="/how-it-works" style={{ color: 'var(--sg-ink)' }}>
              See how it works →
            </Link>
            {' · '}
            <Link href="/pricing" style={{ color: 'var(--sg-ink)' }}>
              Full pricing →
            </Link>
          </p>
        </div>
      </section>

      <FaqSection items={JOB_CAPTURE_FAQS} heading="Job Capture questions" />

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
          Four installs a week, max. 50% deposit to start; site live in ≤72 business hours or we work free until
          it is.
        </p>
        <Link
          href="/book"
          className="sg-btn sg-btn-primary"
          style={{ padding: '16px 24px', display: 'inline-block' }}
        >
          Book a Launch Call
        </Link>
      </section>

      <FooterSite />
    </div>
  )
}
