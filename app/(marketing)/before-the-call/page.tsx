import Link from 'next/link'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { FooterLanding } from '@/components/marketing/footer'
import { SocialLinks } from '@/components/marketing/social-links'
import { PrecallPlayer } from '@/components/marketing/precall-player'
import { CheckoutStripeButton } from '@/components/marketing/checkout-stripe-button'
import { pageMetadata } from '@/lib/seo/metadata'
import { STRIPE_CHECKOUT_URL } from '@/lib/marketing/urls'
import { parsePrecallEmbed, PRECALL_VSL_URL } from '@/lib/marketing/precall-vsl'

export const metadata = pageMetadata({
  title: 'Before we talk',
  description:
    'A short letter from Jason before your Launch Call. Offers, prices, and how the call will go — no pressure.',
  path: '/before-the-call',
  noIndex: true,
})

const OFFERS = [
  {
    name: 'Job Capture Launch',
    price: '$4,997',
    note: 'Most shops · one payment',
    body: 'Live lead-capture site in ≤72 business hours, Ghost on the phones, month 1 included.',
  },
  {
    name: 'Website Launch',
    price: '$1,997',
    note: 'Site only',
    body: 'The site if your phones are already covered. Same 72-hour clock. No Ghost included.',
  },
  {
    name: 'Ghost Agent',
    price: '$997 + $497/mo',
    note: 'Phones · cancel any month',
    body: 'Missed calls, after-hours, and estimate follow-up that books your calendar. Best when the site already works.',
  },
] as const

export default function BeforeTheCallPage() {
  const embed = parsePrecallEmbed(PRECALL_VSL_URL)

  return (
    <div className="sg-rail">
      <header
        className="sg-header"
        style={{ borderBottom: '1.5px solid var(--sg-ink)' }}
      >
        <Link href="/" className="sg-lockup">
          <GhostMark size={22} />
          <span className="sg-wordmark">Service Ghost</span>
        </Link>
        <div className="sg-header-end">
          <SocialLinks variant="nav" />
          <span
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--sg-muted)',
              textAlign: 'right',
              maxWidth: '18ch',
              lineHeight: 1.35,
            }}
          >
            For your Launch Call
          </span>
        </div>
      </header>

      <main id="content">
        <section
          className="sg-pad"
          style={{
            paddingTop: 36,
            paddingBottom: 28,
            borderBottom: '1.5px solid var(--sg-ink)',
          }}
        >
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 14 }}>
            Watch before we talk · ~3:30
          </div>
          <h1
            style={{
              fontSize: 'clamp(28px, 7vw, 44px)',
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
              margin: '0 0 12px',
              maxWidth: '16ch',
            }}
          >
            So the call can be a conversation.
          </h1>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.55,
              color: 'var(--sg-muted)',
              margin: '0 0 22px',
              maxWidth: '42ch',
            }}
          >
            You already have time with Jason. This letter covers what Service Ghost does, what it costs, and
            how we&apos;ll use the 15 minutes. No pitch dump on the call.
          </p>
          <PrecallPlayer embed={embed} />
        </section>

        <section
          className="sg-pad"
          style={{
            paddingTop: 32,
            paddingBottom: 32,
            borderBottom: '1.5px solid var(--sg-ink)',
            background: 'var(--sg-raised)',
          }}
        >
          <h2 style={{ fontSize: 22, lineHeight: 1.15, margin: '0 0 10px' }}>How the call will go</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.55, margin: '0 0 0', maxWidth: '52ch' }}>
            Jason will ask if you have questions, or if you&apos;re ready to move forward. Either answer is
            fine. We&apos;re not here to corner you. We&apos;re here to decide yes or not — like two owners
            talking.
          </p>
        </section>

        <section className="sg-pad" style={{ paddingTop: 32, paddingBottom: 8 }}>
          <h2 style={{ fontSize: 22, lineHeight: 1.15, margin: '0 0 18px' }}>The three paths</h2>
          <div style={{ display: 'grid', gap: 0 }}>
            {OFFERS.map((o) => (
              <div
                key={o.name}
                style={{
                  borderTop: '1.5px solid var(--sg-ink)',
                  padding: '16px 0',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    alignItems: 'baseline',
                    flexWrap: 'wrap',
                  }}
                >
                  <strong style={{ fontSize: 16 }}>{o.name}</strong>
                  <span
                    style={{
                      fontFamily: 'var(--sg-font-mono)',
                      fontSize: 15,
                    }}
                  >
                    {o.price}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 11,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--sg-muted)',
                    margin: '4px 0 8px',
                  }}
                >
                  {o.note}
                </div>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>
                  {o.body}
                </p>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)', margin: '8px 0 24px' }}>
            Default for a weak site or both leaks: Job Capture Launch. 50% deposit starts the clock. You own
            the CRM and calendar. We integrate with GoHighLevel and ServiceTitan. Max 4 installs a week — real,
            not a countdown timer.
          </p>
        </section>

        <section
          className="sg-pad"
          style={{
            paddingTop: 8,
            paddingBottom: 32,
            borderBottom: '1.5px solid var(--sg-ink)',
          }}
        >
          <h2 style={{ fontSize: 22, lineHeight: 1.15, margin: '0 0 12px' }}>The letter (if you&apos;d rather read)</h2>
          <div style={{ fontSize: 15.5, lineHeight: 1.65, maxWidth: '58ch' }}>
            <p>
              Hey — it&apos;s Jason. You&apos;re on the calendar. I don&apos;t want our 15 minutes to be me
              talking at you. So here it is, once, in a letter.
            </p>
            <p>
              Service Ghost is for roofing, HVAC, plumbing, and electrical shops. You make money on the tools.
              You lose money when a lead calls and nobody answers, or the website is dead on a phone. Agencies
              take months. Chat widgets don&apos;t pick up the phone. A CRM login by itself is not a recipe.
            </p>
            <p>
              We get a job-capture site live in about 72 business hours, wired to the CRM and calendar you
              already run, and put a Ghost on missed calls so jobs book while you stay on the job. We integrate
              with <strong>GoHighLevel</strong> and <strong>ServiceTitan</strong>. You own the accounts. We
              don&apos;t hostage them.
            </p>
            <p>
              Most owners do Job Capture Launch at four thousand nine hundred ninety-seven — site, Ghost, first
              month in. If the phones are fine and the site is the leak, Website Launch is nineteen ninety-seven.
              If the site is fine and the phones leak, Ghost Agent is nine ninety-seven to set up and four
              ninety-seven a month, cancel any month.
            </p>
            <p>
              Guarantee: if that site isn&apos;t live in 72 business hours of deposit, intake, and access, we
              keep working at no extra labor until it is. Not a cash refund — we finish.
            </p>
            <p>
              We don&apos;t run your ads. We don&apos;t promise a job count. We don&apos;t invent case studies.
            </p>
            <p style={{ marginBottom: 0 }}>
              On the call I&apos;ll ask if you have questions, or if you want to move forward. That&apos;s it.
              See you then.
            </p>
          </div>
        </section>

        <section
          className="sg-pad"
          style={{ paddingTop: 32, paddingBottom: 48, borderBottom: '1.5px solid var(--sg-ink)' }}
        >
          <h2 style={{ fontSize: 22, lineHeight: 1.15, margin: '0 0 8px' }}>Already clear?</h2>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--sg-muted)', maxWidth: '48ch', margin: '0 0 18px' }}>
            You don&apos;t have to wait for the call. 50% deposit on Job Capture Launch starts the install
            clock. Or just show up — we&apos;ll talk.
          </p>
          <div style={{ maxWidth: 360 }}>
            <CheckoutStripeButton
              href={STRIPE_CHECKOUT_URL}
              label="Start Job Capture · 50% deposit"
              event="precall_deposit_click"
            />
          </div>
          <p
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 11,
              color: 'var(--sg-muted)',
              margin: '12px 0 0',
            }}
          >
            $2,498.50 today · balance on go-live ·{' '}
            <Link href="/pricing">all prices</Link>
          </p>
        </section>
      </main>
      <FooterLanding />
    </div>
  )
}
