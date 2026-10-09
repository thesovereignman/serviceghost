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
          Last updated 9 October 2026 · offer names updated; legal effect flagged for Jason/counsel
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
              'The scope named in your engagement — Ghost System or Ghost Care — as described on the pricing page on the day you bought it. Scope changes get quoted before work starts, in writing.',
            ],
            [
              '02 · Payment',
              'Ghost System $4,997 — a 50% deposit up front, the balance invoiced on go-live. Ghost Care $497 monthly or $4,970/year upfront, no setup fee. Optional Ghost Care Priority add-on $97/mo. The Job Leak Scorecard and the 15-minute call are free. Invoices are due on receipt. Work pauses if an invoice goes 14 days past due. [Jason/counsel: confirm the deposit is non-refundable, and that month one of Ghost Care is included in the Ghost System price, before treating this as binding.]',
            ],
            [
              '03 · Ending it',
              'Ghost Care: cancel any time, effective at the end of the month you’ve paid for (annual prepaid runs through the year paid). Ghost System: if you cancel after work has begun, you pay for what’s been delivered and keep it. [Jason/counsel: confirm whether the 50% deposit is non-refundable on cancel.]',
            ],
            [
              '04 · What you own',
              'Everything we make for you, once it’s paid for: the site, the copy, the automations, the accounts. We keep the right to describe the work publicly only if you agree in writing, by name.',
            ],
            [
              '05 · What we don’t promise',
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
