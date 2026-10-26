'use client'

import { useActionState, useEffect, useRef } from 'react'
import { submitAssessment, type AssessmentState } from '@/app/(marketing)/assessment/actions'
import { PhIdentityFields } from '@/components/analytics/PhIdentityFields'
import { captureEvent } from '@/lib/analytics/posthog'
import { EVENT, type AssessmentSurface } from '@/lib/analytics/events'
import { ASSESSMENT_TRADE_OPTIONS } from '@/lib/leads/trades'
import { trackConfirmedMetaBrowserEvent, waitForMetaBrowserDispatch } from '@/components/analytics/MetaPixel'

const initial: AssessmentState = null

export function AssessmentForm({
  surface = 'page',
  defaultWebsite = '',
  defaultTrade = '',
}: {
  surface?: AssessmentSurface
  defaultWebsite?: string
  defaultTrade?: string
}) {
  const [state, action, pending] = useActionState(submitAssessment, initial)
  const started = useRef(false)
  const trackedLead = useRef<{ id: string; wait: Promise<boolean> } | null>(null)

  useEffect(() => {
    if (state?.status !== 'success') return
    let active = true
    if (state.leadId && trackedLead.current?.id !== state.leadId) {
      const queued = trackConfirmedMetaBrowserEvent('Lead', state.leadId)
      trackedLead.current = {
        id: state.leadId,
        wait: queued ? waitForMetaBrowserDispatch() : Promise.resolve(false),
      }
    }
    const wait = state.leadId && trackedLead.current?.id === state.leadId
      ? trackedLead.current.wait
      : Promise.resolve(false)
    void wait.then(() => {
      if (active) {
        // Full navigation unloads trackers before the PII-bearing booking URL.
        window.location.assign(state.bookUrl)
      }
    })
    return () => { active = false }
  }, [state])

  function onStarted() {
    if (started.current) return
    started.current = true
    captureEvent(EVENT.assessment_started, { surface })
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  if (state?.status === 'success') {
    return <p role="status">Scorecard request received. <a href={state.bookUrl}>Continue to booking</a>.</p>
  }

  return (
    <form action={action} noValidate className="form">
      <div className="eyebrow">Your site and how to reach you</div>
      <PhIdentityFields />
      <input type="hidden" name="surface" value={surface} />
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ display: 'none' }}
      />
      <Field
        label="Website"
        name="website"
        placeholder="marinosplumbing.com"
        inputMode="url"
        autoComplete="url"
        defaultValue={defaultWebsite}
        error={fe?.website?.[0]}
        onFocus={onStarted}
      />
      <Field
        label="Your name"
        name="name"
        placeholder="Mike Rivera"
        autoComplete="name"
        error={fe?.name?.[0]}
        onFocus={onStarted}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder="you@yourbusiness.com"
        autoComplete="email"
        inputMode="email"
        error={fe?.email?.[0]}
        onFocus={onStarted}
      />
      <Field
        label="Mobile"
        name="phone"
        type="tel"
        placeholder="(512) 555-0148"
        autoComplete="tel"
        inputMode="tel"
        error={fe?.phone?.[0]}
        onFocus={onStarted}
      />
      <Field
        label="Business name"
        name="businessName"
        placeholder="Rivera Plumbing"
        autoComplete="organization"
        error={fe?.businessName?.[0]}
        onFocus={onStarted}
      />
      <label className="fl">
        Trade
        <select
          name="businessType"
          className="input"
          required
          defaultValue={defaultTrade}
          onFocus={onStarted}
          aria-label="Trade"
        >
          <option value="" disabled>
            Select your trade
          </option>
          {ASSESSMENT_TRADE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {fe?.businessType?.[0] ? <div className="field-err">{fe.businessType[0]}</div> : null}
      </label>
      <label className="check-row">
        <input type="checkbox" name="smsConsent" value="on" />
        <span>
          Jason may text this mobile once with your Job Leak Score. Msg &amp; data rates may apply.
          Reply STOP to opt out.
        </span>
      </label>
      {state?.status === 'error' && !fe ? (
        <p role="alert" className="field-err">
          {state.error}
        </p>
      ) : null}
      {state?.status === 'error' && fe ? (
        <p role="alert" className="field-err">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn btn-l btn-ink">
        {pending ? 'Reading your site…' : 'Send me the scorecard'}
      </button>
      <p className="cap" style={{ textAlign: 'center' }}>
        The scorecard lands in 24 to 48 hours. After you send this, pick a 15-minute slot with Jason.
      </p>
    </form>
  )
}

function Field({
  label,
  name,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
  error,
  defaultValue,
  onFocus,
}: {
  label: string
  name: string
  type?: string
  placeholder?: string
  autoComplete?: string
  inputMode?: 'url' | 'email' | 'text' | 'tel'
  error?: string
  defaultValue?: string
  onFocus?: () => void
}) {
  return (
    <label className="fl">
      {label}
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="input"
        required
        defaultValue={defaultValue}
        onFocus={onFocus}
      />
      {error ? <div className="field-err">{error}</div> : null}
    </label>
  )
}
