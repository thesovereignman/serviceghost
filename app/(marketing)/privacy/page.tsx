import Link from 'next/link'
import { pageMetadata } from '@/lib/seo/metadata'
import { TrackingConsentSettings } from '@/components/analytics/TrackingConsent'

export const metadata = pageMetadata({
  title: 'Privacy',
  description:
    'Service Ghost privacy policy — what we collect for scorecard requests and client work, why we hold it, and how to delete it.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <div className="sg-rail sg-rail-wide">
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
          Last updated 25 October 2026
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
          We use the details you provide to deliver the scorecard or service you request, or to administer a giveaway entry. Optional site analytics and advertising measurement require your affirmative choice. Giveaway marketing permissions are separate from contest administration and from this tracking choice.
        </p>

        {(
          [
            [
              'Golden Ticket giveaway',
              'We collect your name, email, optional phone number, business details, entry answers, source tags, rules acceptance and separate messaging permissions. We use our database to maintain entry, consent and drawing records, and GoHighLevel to deliver entry and result notices. Optional promotional emails and texts require separate permission and do not affect entry or odds. Reply STOP to opt out of texts; use your private receipt to withdraw optional marketing permission. Giveaway pages are excluded from optional site analytics. Records are retained as needed to administer the promotion, answer disputes and meet applicable recordkeeping obligations. Requests about these records can be sent to privacy@serviceghost.ai.',
            ],
            [
              '01 · What we collect',
              'For a scorecard or inquiry, we collect the form details you submit. Stripe holds payment details for a paid report or service. If you allow optional tracking, we store a preference cookie for 180 days and a first-touch source cookie for up to 90 days; the latter can include UTM tags, gclid, fbclid, landing path and referrer. Analytics providers may set their own cookies. Declining optional tracking stops these scripts from loading on later visits. Your browser’s Global Privacy Control signal also keeps optional tracking off.',
            ],
            [
              '02 · Why we hold it',
              'We use form and payment records to respond to requests, deliver reports and client work, and keep business records. With your separate permission, we may send marketing messages. If you allow optional tracking, we use visit and confirmed lead events to understand advertising and site performance. A button click or confirmation page view is not treated as a booked call or payment.',
            ],
            [
              '03 · Who else sees it',
              'Service providers include GoHighLevel for contacts and messages, our database and email providers, Stripe for payments, Vercel for hosting, and AI providers for requested reports. The Widgo chat widget loads on ordinary marketing pages so visitors can start a conversation; its provider can receive technical connection data and information you choose to enter in chat. Widgo and optional trackers are excluded from prefill, report and booking-confirmation URLs. With optional tracking allowed and no Global Privacy Control signal, PostHog, ELU and Whop may process site activity. On eligible pages under that same condition, the active Meta browser Pixel sends page views; after a form record is saved, it sends a Lead or Contact event with an opaque event ID and no raw form answers or contact details. After a saved form record, the active Meta server integration makes a best-effort matching event attempt under that same condition, with a hashed email, browser identifiers and technical connection data. Advertising data sharing may have different legal treatment from a sale of contact records.',
            ],
            [
              '04 · How long',
              'We keep records for the period needed to provide the requested service and meet applicable business or legal obligations. The optional tracking preference lasts up to 180 days and the first-touch source cookie up to 90 days unless you change your choice or clear your browser data. Ask us about a particular record or deletion at privacy@serviceghost.ai.',
            ],
            [
              '05 · Your rights',
              'You can ask what information we hold, request a correction or deletion, and change your optional tracking choice below. Write to privacy@serviceghost.ai. We will handle requests under applicable law and any recordkeeping obligations.',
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

        <TrackingConsentSettings />

        <p style={{ fontSize: 13, color: 'var(--sg-muted)', marginTop: 32 }}>
          Also see{' '}
          <Link href="/terms" style={{ color: 'var(--sg-ink)' }}>
            Terms
          </Link>
          .
        </p>
      </section>
    </div>
  )
}
