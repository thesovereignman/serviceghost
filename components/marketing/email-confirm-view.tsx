import Link from 'next/link'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'
import type { OptInStatus } from '@/lib/email/opt-in'

export function EmailConfirmView({ status, grow = false, held = false }: { status: OptInStatus; grow?: boolean; held?: boolean }) {
  const success = status === 'confirmed' || status === 'already'
  // Held = stored but over a build limit. Make no promise that a scorecard is coming.
  const heldCopy = success && held
  const title = heldCopy ? 'Your email is confirmed.' : success && grow ? 'Your Grow scorecard request is confirmed.' : success
    ? 'Your scorecard is on its way.'
    : status === 'expired'
      ? 'That confirm link expired.'
      : status === 'error'
        ? 'We could not confirm that email.'
        : 'That confirm link is not valid.'
  const growBody = status === 'already'
    ? 'This address is already confirmed for your scorecard preview.'
    : 'We’ll email your Grow scorecard preview to this address after the report is reviewed.'
  const body = heldCopy
    ? 'Thanks. Jason has your request and will look at it personally.'
    : success && grow ? growBody : success
    ? 'We will email it to the address you confirmed. You can keep using the scorecard on this site.'
    : status === 'expired'
      ? 'Submit the form again and we will send a new link. It lasts 48 hours.'
      : status === 'error'
        ? 'Please try the link again in a minute.'
        : 'Submit the form again and we will send a new link.'

  return (
    <div className="sg-rail">
      <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 96 }}>
        <div style={{ maxWidth: 640 }}>
          <div className="sg-eyebrow" style={{ marginBottom: 20 }}>
            {success ? 'Email confirmed' : 'Email confirmation'}
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', lineHeight: 1.04, letterSpacing: '-0.02em', margin: '0 0 16px' }}>
            {title}
          </h1>
          <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>{body}</p>
          {grow ? (
            <p><a href="https://jason.report/" className="sg-btn sg-btn-primary">Return to jason.report</a></p>
          ) : success ? (
            <p>
              <a href={BOOK_URL} className="sg-btn sg-btn-primary">
                Fix My Leaks
              </a>
            </p>
          ) : (
            <p>
              <Link href="/assessment" className="sg-btn sg-btn-primary">
                Request a scorecard
              </Link>
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
