import Link from 'next/link'
import { WaitlistForm } from '@/components/marketing/waitlist-form'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Install waitlist',
  description:
    'Ghost System is installed by the founder, so install weeks are limited. Join the waitlist and we email you when the next install week opens.',
  path: '/waitlist',
  // Not in the sitemap: there is no live capacity count behind this page yet.
  noIndex: true,
  noIndexFollow: true,
})

type WaitlistState = 'open' | 'confirm'

function resolveState(params: { state?: string }): WaitlistState {
  return params.state === 'confirm' ? 'confirm' : 'open'
}

/**
 * Waitlist only. The old seat counter showed a hard-coded demo value
 * ("2 seats left this week"), so it was removed. Add a seat count back only
 * when it reads from a number the founder actually updates.
 */
export default async function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>
}) {
  const params = await searchParams
  const isConfirm = resolveState(params) === 'confirm'

  return (
    <div className="sg-rail sg-rail-wide">
      <section
        className="sg-pad"
        style={{
          paddingTop: 68,
          paddingBottom: 56,
          borderBottom: '1.5px solid var(--sg-ink)',
          background: isConfirm ? 'var(--sg-ink)' : undefined,
          color: isConfirm ? 'var(--sg-paper)' : undefined,
        }}
      >
        <div
          className="sg-eyebrow"
          style={{
            color: isConfirm ? 'oklch(95.5% 0.018 90 / 0.7)' : 'var(--sg-madder)',
            marginBottom: 20,
          }}
        >
          Install waitlist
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
          {isConfirm ? "You're on the list." : 'Get the next install week.'}
        </h1>
        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: isConfirm ? 'oklch(95.5% 0.018 90 / 0.72)' : 'var(--sg-muted)',
            maxWidth: '46ch',
            margin: '0 0 32px',
          }}
        >
          {isConfirm
            ? "We'll email you when an install week opens. No drip. No nurture sequence."
            : 'Ghost System is installed by the founder, Jason Rashidnia, so install weeks are limited. Join the list and we email you when the next one opens.'}
        </p>

        {!isConfirm ? (
          <>
            <div style={{ maxWidth: 468 }}>
              <WaitlistForm isFull />
            </div>
            <p style={{ marginTop: 20, fontSize: 14, color: 'var(--sg-muted)' }}>
              Prefer a call?{' '}
              <Link href="/book" style={{ color: 'var(--sg-madder)' }}>
                Fix My Leaks
              </Link>{' '}
              or{' '}
              <Link href="/assessment" style={{ color: 'var(--sg-madder)' }}>
                get the Job Leak Scorecard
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
    </div>
  )
}
