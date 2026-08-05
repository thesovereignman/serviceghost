'use client'

import { useActionState, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { submitRedesignLead, type RedesignLeadState } from '@/app/(marketing)/redesign/actions'
import { captureEvent } from '@/lib/analytics/posthog'

const inputStyle: CSSProperties = {
  background: 'var(--sg-bg)',
  border: '1px solid var(--sg-line)',
  borderRadius: 4,
  padding: '10px 12px',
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

export function RedesignLeadForm() {
  const [state, formAction, pending] = useActionState<RedesignLeadState, FormData>(
    submitRedesignLead,
    null
  )
  const tracked = useRef(false)

  useEffect(() => {
    if (state?.status === 'success' && !tracked.current) {
      tracked.current = true
      captureEvent('redesign_form_submit', { source: 'redesign', offer: '199' })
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
        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--sg-ink)', marginBottom: 10 }}>
          Your preview is in the queue.
        </div>
        <p style={{ fontSize: 14, color: 'var(--sg-muted)', lineHeight: 1.6, margin: 0 }}>
          We&apos;ll email you a private link to your redesigned homepage. No payment, no call,
          no obligation — just look at it. If you love it, it goes live within 24 hours of your
          go-ahead.
        </p>
      </div>
    )
  }

  const fieldErrors = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form
      action={formAction}
      style={{
        background: 'var(--sg-card)',
        border: '1px solid var(--sg-line)',
        borderRadius: 8,
        padding: 36,
        display: 'grid',
        gap: 18,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--sg-ink)' }}>
        See your redesigned homepage — free
      </div>

      {/* Honeypot — hidden from real visitors */}
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }}
      />

      <label style={{ display: 'grid', gap: 6 }}>
        <span style={labelTextStyle}>Your website</span>
        <input type="text" name="websiteUrl" required placeholder="pinecrestplumbing.com" style={inputStyle} />
        <FieldError errors={fieldErrors?.websiteUrl} />
      </label>

      <div className="sg-grid-2" style={{ gap: 14 }}>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>Name</span>
          <input type="text" name="name" required placeholder="Sam" style={inputStyle} />
          <FieldError errors={fieldErrors?.name} />
        </label>
        <label style={{ display: 'grid', gap: 6 }}>
          <span style={labelTextStyle}>Email</span>
          <input type="email" name="email" required placeholder="sam@business.com" style={inputStyle} />
          <FieldError errors={fieldErrors?.email} />
        </label>
      </div>

      <label style={{ display: 'grid', gap: 6 }}>
        <span style={labelTextStyle}>Business name (optional)</span>
        <input type="text" name="businessName" placeholder="Pinecrest Plumbing" style={inputStyle} />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span style={labelTextStyle}>Anything we should know? (optional)</span>
        <textarea
          name="notes"
          rows={3}
          placeholder="We mostly get customers through word of mouth…"
          style={{ ...inputStyle, resize: 'vertical' }}
        />
        <FieldError errors={fieldErrors?.notes} />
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
          padding: '12px 22px',
          borderRadius: 4,
          fontSize: 14,
          fontWeight: 500,
          fontFamily: 'var(--sg-font-sans)',
          cursor: pending ? 'default' : 'pointer',
          opacity: pending ? 0.6 : 1,
        }}
      >
        {pending ? 'Sending…' : 'Show me my new website →'}
      </button>

      <div style={{ fontSize: 12, color: 'var(--sg-muted)', lineHeight: 1.5 }}>
        You don&apos;t pay until you&apos;ve seen and approved the full redesign. Your current
        site stays exactly as it is until you say go.
      </div>
    </form>
  )
}
