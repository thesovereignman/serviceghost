import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Terms',
  description:
    'Service Ghost terms — scope, payment, cancellation, ownership, and what we do not promise.',
  path: '/terms',
})

export default function TermsPage() {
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
          Terms
        </h1>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--sg-muted)', maxWidth: '60ch', margin: '0 0 36px' }}>
          Short version: we ship the work described in your engagement, you pay on the schedule below, either of
          us can end a monthly agreement with notice, and we never promise a revenue figure.
        </p>

        {(
          [
            [
              '01 · What we agree to do',
              'The scope named in your engagement — Ghost System setup and monthly service — as described on the pricing page on the day you bought it. Scope changes get quoted before work starts, in writing.',
            ],
            [
              '02 · Payment',
              'Ghost System is $4,997 setup + $500/month. Setup: lead-capture website, voice agent, GBP cleanup — live in 72 hours. Monthly: voice agent stays live, GBP management, leak monitoring. Cancel anytime.',
            ],
            [
              '03 · Ending it',
              'Ghost System monthly service: cancel any time, effective at the end of the month you\'ve paid for. Setup: if you cancel after work has begun, you pay for what\'s been delivered and keep it.',
            ],
            [
              '04 · What you own',
              'Everything we make for you, once it's paid for: the site, the copy, the automations, the accounts. We keep the right to describe the work publicly only if you agree in writing, by name.',
            ],
            [
              '05 · What we don't promise',
              'A revenue figure, a ranking position, or a lead volume. We promise the work described, shipped, reviewed by a person. Anyone promising you a number is guessing.',
            ],
            [
              '06 · Where disputes go',
              'These terms are governed by the laws of the United States. Before anyone calls a lawyer, call us at hello@serviceghost.ai.',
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
          Not legal advice — have a U.S. lawyer review before treating this as final. Also see{' '}
          <Link href="/privacy" style={{ color: 'var(--sg-ink)' }}>
            Privacy
          </Link>
          .
        </p>
      </section>
      <FooterSite tagline="Across the US · hello@serviceghost.ai" />
    </div>
  )
}
