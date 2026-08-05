import type { Metadata } from 'next'
import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'
import { WaitlistForm } from '@/components/marketing/waitlist-form'

export const metadata: Metadata = {
  title: 'Capacity & Waitlist',
  description:
    'Four Job Capture installs per week. When seats are open, claim one. When full, join the waitlist.',
  openGraph: {
    title: 'Capacity & Waitlist — Service Ghost',
    description: 'Four installs per week. Seats remaining or waitlist.',
  },
}

/** Capacity lock from brand handoff — change when founder updates intake. */
const INSTALLS_PER_WEEK = 4
const SEATS_REMAINING = 2 // Demo default: seats remain. Set 0 to show full state.

type WaitlistState = 'open' | 'full' | 'confirm'

function resolveState(params: { state?: string }): WaitlistState {
  if (params.state === 'confirm') return 'confirm'
  if (params.state === 'full' || SEATS_REMAINING <= 0) return 'full'
  return 'open'
}

export default async function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>
}) {
  const params = await searchParams
  const state = resolveState(params)
  const filled = INSTALLS_PER_WEEK - Math.max(0, SEATS_REMAINING)
  const isFull = state === 'full'
  const isConfirm = state === 'confirm'

  return (
    <div className="sg-rail sg-rail-wide">
      <NavSite />

      <section
        className="sg-pad"
        style={{
          paddingTop: 68,
          paddingBottom: 56,
          borderBottom: '1.5px solid var(--sg-ink)',
          background: isConfirm || isFull ? 'var(--sg-ink)' : undefined,
          color: isConfirm || isFull ? 'var(--sg-paper)' : undefined,
        }}
      >
        <div
          className="sg-eyebrow"
          style={{
            color: isConfirm || isFull ? 'oklch(95.5% 0.018 90 / 0.7)' : 'var(--sg-madder)',
            marginBottom: 20,
          }}
        >
          Capacity · {INSTALLS_PER_WEEK} installs / week
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '14ch',
          }}
        >
          {isConfirm
            ? "You're on the list."
            : isFull
              ? 'This week is full.'
              : 'Seats remaining.'}
        </h1>
        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: isConfirm || isFull ? 'oklch(95.5% 0.018 90 / 0.72)' : 'var(--sg-muted)',
            maxWidth: '46ch',
            margin: '0 0 32px',
          }}
        >
          {isConfirm
            ? "We'll email you when a seat opens. No drip. No nurture sequence. Just the next available install week."
            : isFull
              ? `We take ${INSTALLS_PER_WEEK} Job Capture installs per week. Join the waitlist and we'll notify you when capacity opens.`
              : `We take ${INSTALLS_PER_WEEK} Job Capture installs per week. ${SEATS_REMAINING} seats left this week.`}
        </p>

        {!isConfirm ? (
          <>
            <div style={{ maxWidth: 420, marginBottom: 28 }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }} aria-hidden>
                {Array.from({ length: INSTALLS_PER_WEEK }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: 8,
                      background:
                        i < filled
                          ? 'var(--sg-madder)'
                          : isFull || isConfirm
                            ? 'oklch(95.5% 0.018 90 / 0.18)'
                            : 'var(--sg-rule)',
                    }}
                  />
                ))}
              </div>
              <p
                style={{
                  fontFamily: 'var(--sg-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: isFull ? 'oklch(95.5% 0.018 90 / 0.5)' : 'var(--sg-muted)',
                  margin: 0,
                }}
              >
                {filled} of {INSTALLS_PER_WEEK} claimed
                {!isFull ? ` · ${SEATS_REMAINING} remaining` : ' · waitlist open'}
              </p>
            </div>
            <div style={isFull ? { color: 'var(--sg-ink)' } : undefined}>
              <div
                style={
                  isFull
                    ? {
                        background: 'var(--sg-paper)',
                        padding: 28,
                        maxWidth: 468,
                      }
                    : undefined
                }
              >
                <WaitlistForm isFull={isFull} />
              </div>
            </div>
            <p
              style={{
                marginTop: 20,
                fontSize: 14,
                color: isFull ? 'oklch(95.5% 0.018 90 / 0.55)' : 'var(--sg-muted)',
              }}
            >
              Prefer a call?{' '}
              <Link
                href="/assessment"
                style={{ color: isFull ? 'var(--sg-paper)' : 'var(--sg-madder)' }}
              >
                Book the Job Leak Assessment
              </Link>
              .
            </p>
          </>
        ) : (
          <Link href="/" className="sg-btn sg-btn-ghost" style={{ color: 'var(--sg-paper)' }}>
            Back to home
          </Link>
        )}
      </section>

      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 72 }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 16 }}>
          Why the cap
        </div>
        <h2
          style={{
            fontSize: 'clamp(26px, 3.5vw, 34px)',
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            margin: '0 0 16px',
            maxWidth: '22ch',
          }}
        >
          Four installs. Not a queue of half-done builds.
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '48ch', margin: 0 }}>
          Job Capture is founder-installed. Capacity is the product: we ship live, then stop taking
          new seats until the next week opens.
        </p>
        <p
          style={{
            marginTop: 28,
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--sg-muted)',
          }}
        >
          Preview states:{' '}
          <Link href="/waitlist">open</Link>
          {' · '}
          <Link href="/waitlist?state=full">full</Link>
          {' · '}
          <Link href="/waitlist?state=confirm">confirm</Link>
        </p>
      </section>

      <FooterSite />
    </div>
  )
}
