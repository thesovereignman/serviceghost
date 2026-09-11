import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Privacy',
  description:
    'Service Ghost privacy policy — what we collect for assessments and client work, why we hold it, and how to delete it.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <NavSite />
      <section className="sg-pad" style={{ paddingTop: 68, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 12,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
            marginBottom: 14,
          }}
        >
          Last updated 31 July 2026
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 18px',
          }}
        >
          Privacy
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--sg-muted)', maxWidth: '60ch', margin: '0 0 36px' }}>
          Short version: we collect the address of your website, your name, and your email, so we can send you
          one report. We don&apos;t sell it, we don&apos;t add you to a list, and you can have it deleted by
          asking.
        </p>

        {(
          [
            [
              '01 · What we collect',
              'When you request an assessment: the website address you enter, your name, and your email address. When you become a client: billing details held by our payment processor, and access to the marketing accounts you choose to connect. We do not use tracking pixels from advertising networks on this site. Analytics are first-party and record page views without cross-site ad identifiers.',
            ],
            [
              '02 · Why we hold it',
              'To produce and send the assessment you asked for, to deliver work you have paid for, and to keep records our accountant needs. Nothing else. We will not email you about anything you didn’t ask for.',
            ],
            [
              '03 · Who else sees it',
              'Processors only — email delivery, Stripe for payments, Vercel for hosting, Anthropic for language models with no training on your data. Nobody else receives your information, and we have never sold a record.',
            ],
            [
              '04 · How long',
              'Assessment requests: 12 months, then deleted. Client records: 7 years, because tax law requires it. Ask us to delete an assessment request earlier and we will, same day.',
            ],
            [
              '05 · Your rights',
              'You can ask what we hold, correct it, or have it erased. Write to privacy@serviceghost.ai. We answer within 5 working days.',
            ],
          ] as const
        ).map(([label, body]) => (
          <div
            key={label}
            style={{
              borderTop: '1px solid var(--sg-rule)',
              paddingTop: 22,
              marginBottom: 26,
              maxWidth: 720,
            }}
          >
            <div
              style={{
                fontFamily: 'var(--sg-font-mono)',
                fontSize: 12,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--sg-madder)',
                marginBottom: 10,
              }}
            >
              {label}
            </div>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>{body}</p>
          </div>
        ))}

        <p style={{ fontSize: 13, color: 'var(--sg-muted)', marginTop: 32 }}>
          Structure and voice from the brand handoff. Have a U.S. lawyer review before treating this as final
          counsel. Also see{' '}
          <Link href="/terms" style={{ color: 'var(--sg-ink)' }}>
            Terms
          </Link>
          .
        </p>
      </section>
      <FooterSite tagline="Job Capture for home-service companies across the US · privacy@serviceghost.ai" />
    </div>
  )
}
