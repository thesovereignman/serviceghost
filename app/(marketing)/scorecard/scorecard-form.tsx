'use client'

import { useActionState } from 'react'
import { submitScorecard, type ScorecardState } from './actions'

const initial: ScorecardState = null

export function ScorecardForm() {
  const [state, action, pending] = useActionState(submitScorecard, initial)

  if (state?.status === 'success') {
    return (
      <div
        style={{
          border: '1.5px solid var(--sg-ink)',
          padding: 28,
          background: 'var(--sg-card)',
        }}
      >
        <p className="sg-eyebrow" style={{ color: 'var(--sg-madder)', fontSize: 11, marginBottom: 10 }}>
          Queued
        </p>
        <h2 style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 28, margin: '0 0 10px' }}>
          Your Scorecard is in the queue.
        </h2>
        <p style={{ margin: 0, color: 'var(--sg-ink-2)', maxWidth: 420 }}>
          Real notes on your site and capture gaps — within a day. We don’t spam you. One report, then
          silence unless you reply or book a Launch Call.
        </p>
      </div>
    )
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form action={action} style={{ border: '1.5px solid var(--sg-ink)', padding: 28, background: 'var(--sg-card)' }}>
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden style={{ display: 'none' }} />
      <Field label="Name" name="name" required error={fe?.name?.[0]} />
      <Field label="Work email" name="email" type="email" required error={fe?.email?.[0]} />
      <Field label="Website URL" name="website" placeholder="yourdomain.com" required error={fe?.website?.[0]} />
      <Field label="Trade" name="trade" placeholder="Roofing / HVAC / Plumbing / Electrical" error={fe?.trade?.[0]} />
      <Field label="Phone" name="phone" type="tel" error={fe?.phone?.[0]} />
      {state?.status === 'error' ? (
        <p style={{ color: 'var(--sg-madder)', fontSize: 13, margin: '0 0 12px' }}>{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="sg-btn"
        style={{
          width: '100%',
          background: 'var(--sg-madder)',
          color: '#f5f0e3',
          border: '1.5px solid var(--sg-ink)',
          padding: '14px 18px',
          fontSize: 12,
          cursor: pending ? 'wait' : 'pointer',
          borderRadius: 0,
        }}
      >
        {pending ? 'Sending…' : 'Send me the Scorecard'}
      </button>
      <p style={{ margin: '14px 0 0', fontSize: 13, color: 'var(--sg-ink-2)' }}>
        Three fields that matter. We read your site and name what’s leaking.
      </p>
    </form>
  )
}

function Field({
  label,
  name,
  type = 'text',
  required,
  placeholder,
  error,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  placeholder?: string
  error?: string
}) {
  return (
    <label style={{ display: 'block', marginBottom: 16 }}>
      <span className="sg-mono" style={{ display: 'block', fontSize: 11, marginBottom: 6, color: 'var(--sg-ink-2)' }}>
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        style={{
          width: '100%',
          border: '1.5px solid var(--sg-ink)',
          background: 'var(--sg-bg)',
          padding: '12px 14px',
          fontSize: 15,
          fontFamily: 'var(--sg-font-sans)',
          borderRadius: 0,
          color: 'var(--sg-ink)',
        }}
      />
      {error ? <span style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--sg-madder)' }}>{error}</span> : null}
    </label>
  )
}
