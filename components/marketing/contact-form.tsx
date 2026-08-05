'use client'

import { useActionState, type CSSProperties } from 'react'
import { submitContactLead, type ContactLeadState } from '@/app/(marketing)/contact/actions'

const initial: ContactLeadState = null

const fieldStyle: CSSProperties = {
  width: '100%',
  border: '1.5px solid var(--sg-ink)',
  background: 'var(--sg-bg)',
  padding: '12px 14px',
  fontSize: 15,
  fontFamily: 'var(--sg-font-sans)',
  borderRadius: 0,
  color: 'var(--sg-ink)',
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactLead, initial)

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
          Sent
        </p>
        <h2 style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 28, margin: '0 0 10px' }}>
          Message received.
        </h2>
        <p style={{ margin: 0, color: 'var(--sg-ink-2)' }}>
          We’ll reply from hello@serviceghost.ai. Prefer calendar? Book a Launch Call from the nav.
        </p>
      </div>
    )
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form
      action={formAction}
      style={{ border: '1.5px solid var(--sg-ink)', padding: 28, background: 'var(--sg-card)' }}
    >
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ display: 'none' }}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Field label="First name" name="firstName" required error={fe?.firstName?.[0]} />
        <Field label="Last name" name="lastName" required error={fe?.lastName?.[0]} />
      </div>
      <Field label="Work email" name="email" type="email" required error={fe?.email?.[0]} />
      <Field label="Company" name="company" required error={fe?.company?.[0]} />
      <Field label="Phone" name="phone" type="tel" error={fe?.phone?.[0]} />
      <Field
        label="Trade"
        name="businessType"
        placeholder="Roofing / HVAC / Plumbing / Electrical"
        error={fe?.businessType?.[0]}
      />
      <label style={{ display: 'block', marginBottom: 16 }}>
        <span
          className="sg-mono"
          style={{ display: 'block', fontSize: 11, marginBottom: 6, color: 'var(--sg-ink-2)' }}
        >
          Message
        </span>
        <textarea name="message" rows={4} style={{ ...fieldStyle, resize: 'vertical' }} />
        {fe?.message?.[0] ? (
          <span style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--sg-madder)' }}>
            {fe.message[0]}
          </span>
        ) : null}
      </label>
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
        {pending ? 'Sending…' : 'Send message'}
      </button>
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
      <span
        className="sg-mono"
        style={{ display: 'block', fontSize: 11, marginBottom: 6, color: 'var(--sg-ink-2)' }}
      >
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        style={fieldStyle}
      />
      {error ? (
        <span style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--sg-madder)' }}>
          {error}
        </span>
      ) : null}
    </label>
  )
}
