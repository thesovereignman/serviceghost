'use client'

import { useActionState } from 'react'
import { submitContactLead, type ContactLeadState } from '@/app/(marketing)/contact/actions'

const initial: ContactLeadState = null

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactLead, initial)

  if (state?.status === 'success') {
    return (
      <div>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 10 }}>
          Sent
        </div>
        <h2 style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 28, margin: '0 0 10px' }}>
          Message received.
        </h2>
        <p style={{ margin: 0, color: 'var(--sg-muted)' }}>
          We&apos;ll reply from hello@serviceghost.ai. Prefer calendar? Fix My Leaks with Jason from the nav — 15 minutes, no obligation.
        </p>
      </div>
    )
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form action={formAction}>
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ display: 'none' }}
      />
      <div
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
          borderBottom: '1.5px solid var(--sg-ink)',
          paddingBottom: 10,
          marginBottom: 24,
        }}
      >
        Write to us
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Field label="First name" name="firstName" required error={fe?.firstName?.[0]} />
        <Field label="Last name" name="lastName" required error={fe?.lastName?.[0]} />
      </div>
      <Field label="Work email" name="email" type="email" required mono error={fe?.email?.[0]} />
      <Field label="Company" name="company" required error={fe?.company?.[0]} />
      <Field label="Phone" name="phone" type="tel" error={fe?.phone?.[0]} />
      <Field
        label="Trade"
        name="businessType"
        placeholder="Roofing / HVAC / Plumbing / Electrical"
        error={fe?.businessType?.[0]}
      />
      <label style={{ display: 'block', marginBottom: 16 }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em' }}>
          Message
        </span>
        <textarea
          name="message"
          rows={4}
          className="sg-input sg-input-name"
          style={{ resize: 'vertical' }}
        />
      </label>
      {state?.status === 'error' ? (
        <p style={{ color: 'var(--sg-madder)', fontSize: 13, margin: '0 0 12px' }}>{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="sg-btn sg-btn-primary"
        style={{ width: '100%', padding: 17 }}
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
  mono,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  placeholder?: string
  error?: string
  mono?: boolean
}) {
  return (
    <label style={{ display: 'block', marginBottom: 16 }}>
      <span className="sg-label" style={{ letterSpacing: '0.08em' }}>
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className={mono ? 'sg-input' : 'sg-input sg-input-name'}
      />
      {error ? (
        <span style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--sg-madder)' }}>
          {error}
        </span>
      ) : null}
    </label>
  )
}
