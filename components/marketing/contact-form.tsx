'use client'

import { useActionState, useEffect, useRef } from 'react'
import { submitContactLead, type ContactLeadState } from '@/app/(marketing)/contact/actions'
import { PhIdentityFields } from '@/components/analytics/PhIdentityFields'
import { trackConfirmedMetaBrowserEvent } from '@/components/analytics/MetaPixel'

const initial: ContactLeadState = null

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactLead, initial)
  const trackedLead = useRef<string | null>(null)

  useEffect(() => {
    if (state?.status !== 'success' || !state.leadId || trackedLead.current === state.leadId) return
    trackedLead.current = state.leadId
    trackConfirmedMetaBrowserEvent('Contact', state.leadId)
  }, [state])

  if (state?.status === 'success') {
    return (
      <div>
        <div className="eyebrow" style={{ marginBottom: 10 }}>
          Sent
        </div>
        <h3 style={{ margin: '0 0 10px' }}>Message received.</h3>
        <p style={{ margin: 0 }}>
          We will reply from hello@serviceghost.ai. Prefer a calendar? Fix My Leaks from the nav. 15
          minutes, no obligation.
        </p>
      </div>
    )
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form action={formAction} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <PhIdentityFields />
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ display: 'none' }}
      />
      <div className="eyebrow">Write to us</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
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
      <label className="fl">
        Message
        <textarea name="message" rows={4} className="input" style={{ height: 'auto', padding: 16, resize: 'vertical' }} />
      </label>
      {state?.status === 'error' ? <p className="field-err">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="btn btn-l btn-primary" style={{ width: '100%' }}>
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
    <label className="fl">
      {label}
      <input name={name} type={type} required={required} placeholder={placeholder} className="input" />
      {error ? <span className="field-err">{error}</span> : null}
    </label>
  )
}
