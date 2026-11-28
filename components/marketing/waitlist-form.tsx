'use client'

import { PhIdentityFields } from '@/components/analytics/PhIdentityFields'
import { useActionState } from 'react'
import Link from 'next/link'
import { submitWaitlist, type WaitlistState } from '@/app/(marketing)/waitlist/actions'

const initial: WaitlistState = null

export function WaitlistForm({
  isFull,
}: {
  isFull: boolean
}) {
  const [state, formAction, pending] = useActionState(submitWaitlist, initial)

  if (state?.status === 'success') {
    return (
      <div>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 12 }}>
          Confirmed
        </div>
        <h2
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 'clamp(28px, 4vw, 36px)',
            lineHeight: 1.1,
            margin: '0 0 14px',
            maxWidth: '14ch',
          }}
        >
          You&apos;re on the list.
        </h2>
        <p style={{ margin: '0 0 24px', color: 'var(--sg-muted)', maxWidth: '42ch', lineHeight: 1.55 }}>
          We&apos;ll email you when a seat opens. No drip. No nurture sequence. Just the next
          available install week.
        </p>
        <Link href="/" className="sg-btn sg-btn-ghost">
          Back to home
        </Link>
      </div>
    )
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form action={formAction} style={{ display: 'grid', gap: 14, maxWidth: 420 }}>
      <PhIdentityFields />
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ display: 'none' }}
      />
      <input type="hidden" name="intent" value={isFull ? 'waitlist' : 'claim-seat'} />
      <label style={{ display: 'block' }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em' }}>
          Work email
        </span>
        <input
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          className="sg-input"
          aria-invalid={Boolean(fe?.email)}
        />
        {fe?.email?.[0] ? (
          <span style={{ display: 'block', color: 'var(--sg-madder)', fontSize: 13, marginTop: 6 }}>
            {fe.email[0]}
          </span>
        ) : null}
      </label>
      <label style={{ display: 'block' }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em' }}>
          Company <span style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
        </span>
        <input
          name="company"
          type="text"
          placeholder="Company"
          className="sg-input sg-input-name"
        />
      </label>
      {state?.status === 'error' ? (
        <p style={{ color: 'var(--sg-madder)', fontSize: 13, margin: 0 }}>{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="sg-btn sg-btn-primary"
        style={{ padding: 16 }}
      >
        {pending ? 'Sending…' : isFull ? 'Join the waitlist' : 'Claim a seat'}
      </button>
    </form>
  )
}
