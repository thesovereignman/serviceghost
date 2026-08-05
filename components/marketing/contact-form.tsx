'use client'

import { useActionState, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { submitContactLead, type ContactLeadState } from '@/app/(marketing)/contact/actions'
import { captureEvent } from '@/lib/analytics/posthog'

const inputStyle: CSSProperties = {
  background: 'var(--sg-bg)',
  border: '1px solid var(--sg-line)',
  borderRadius: 4,
  padding: '9px 12px',
  fontSize: 13,
  color: 'var(--sg-ink)',
  fontFamily: 'var(--sg-font-sans)',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
}

const labelTextStyle: CSSProperties = {
  fontSize: 12,
  fontWeight: 500,
  color: 'var(--sg-ink)',
  fontFamily: 'var(--sg-font-mono)',
}

const errorTextStyle: CSSProperties = {
  fontSize: 12,
  color: '#8a2c10',
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null
  return <span style={errorTextStyle}>{errors[0]}</span>
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState<ContactLeadState, FormData>(
    submitContactLead,
    null
  )
  const tracked = useRef(false)

  useEffect(() => {
    if (state?.status === 'success' && !tracked.current) {
      tracked.current = true
      captureEvent('contact_form_submit', { source: 'contact' })
    }
  }, [state])

  if (state?.status === 'success') {
    return (
      <div
        style={{
          background: 'var(--sg-card)',
          border: '1px solid var(--sg-line)',
          borderRadius: 8,
          padding: 36,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 34, marginBottom: 12 }}>✓</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 10 }}>
          Got it — we&apos;ll be in touch within one business day.
        </div>
        <p style={{ fontSize: 13, color: 'var(--sg-muted)', lineHeight: 1.6, margin: 0 }}>
          We&apos;ll review your business before we reply, so the first conversation is about your
          numbers — not a generic pitch.
        </p>
      </div>
    )
  }

  const fieldErrors = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <div
      style={{
        background: 'var(--sg-card)',
        border: '1px solid var(--sg-line)',
        borderRadius: 8,
        padding: 36,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 28 }}>
        Book a 30-minute call
      </div>
      <form action={formAction} style={{ display: 'grid', gap: 18 }}>
        {/* Honeypot — hidden from real visitors */}
        <input
          type="text"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }}
        />

        <div className="sg-grid-2" style={{ gap: 14 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <span style={labelTextStyle}>First name</span>
            <input type="text" name="firstName" required placeholder="Sam" style={inputStyle} />
            <FieldError errors={fieldErrors?.firstName} />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span style={labelTextStyle}>Last name</span>
            <input type="text" name="lastName" required placeholder="Okafor" style={inputStyle} />
            <FieldError errors={fieldErrors?.lastName} />
          </label>
        </div>

        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>Work email</span>
          <input type="email" name="email" required placeholder="sam@business.com" style={inputStyle} />
          <FieldError errors={fieldErrors?.email} />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>Company</span>
          <input type="text" name="company" required placeholder="Pinecrest Plumbing" style={inputStyle} />
          <FieldError errors={fieldErrors?.company} />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>Phone (optional)</span>
          <input type="tel" name="phone" placeholder="+1 555 000 0000" style={inputStyle} />
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>Business type</span>
          <select name="businessType" defaultValue="" style={{ ...inputStyle, appearance: 'none' }}>
            <option value="">Select your industry</option>
            <option>Local services</option>
            <option>Restaurants &amp; retail</option>
            <option>eCommerce</option>
            <option>Home services</option>
            <option>Franchise</option>
            <option>Agency</option>
            <option>Other</option>
          </select>
        </label>

        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>What&apos;s your biggest growth challenge?</span>
          <textarea
            name="message"
            rows={4}
            placeholder="Tell us what's not working..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
          <FieldError errors={fieldErrors?.message} />
        </label>

        {state?.status === 'error' && !fieldErrors && (
          <div style={errorTextStyle}>{state.error}</div>
        )}

        <button
          type="submit"
          disabled={pending}
          style={{
            background: 'var(--sg-accent)',
            border: '1px solid var(--sg-ink)',
            color: 'var(--sg-ink)',
            padding: '12px 0',
            borderRadius: 4,
            fontSize: 14,
            fontWeight: 500,
            fontFamily: 'var(--sg-font-sans)',
            cursor: pending ? 'default' : 'pointer',
            opacity: pending ? 0.6 : 1,
          }}
        >
          {pending ? 'Sending…' : 'Request a demo →'}
        </button>

        <div style={{ fontSize: 12, color: 'var(--sg-muted)', lineHeight: 1.5 }}>
          No spam, no drip campaign — a real reply from a real person.
        </div>
      </form>
    </div>
  )
}
