'use client'

import { useActionState, useEffect, useId, useRef, useState } from 'react'
import { submitAssessment, type AssessmentState } from '@/app/(marketing)/assessment/actions'
import { PhIdentityFields } from '@/components/analytics/PhIdentityFields'
import { captureEvent } from '@/lib/analytics/posthog'
import { EVENT, type AssessmentSurface } from '@/lib/analytics/events'
import { browserOptionalTrackingConsent } from '@/lib/analytics/consent'
import { extractFirstTouchFromSearch } from '@/lib/analytics/first-touch'
import { assessmentSchema } from '@/lib/leads/assessment-schema'
import { SCORECARD_DELIVERY_TIMING } from '@/lib/leads/scorecard-copy'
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
  const epic = surface === 'epic'
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const submitting = useRef(false)
  // Controlled values survive validation and transport failures, including
  // React's automatic reset of uncontrolled fields after resolved actions.
  const [values, setValues] = useState({
    website: defaultWebsite, name: '', email: '', phone: '', businessName: '', businessType: defaultTrade,
  })
  const [state, action, pending] = useActionState(async (prev: AssessmentState, data: FormData): Promise<AssessmentState> => {
    try {
      if (epic) {
        const parsed = assessmentSchema.safeParse({ ...Object.fromEntries(data), smsConsent: false })
        if (!parsed.success) {
          return { status: 'error', error: 'A couple of fields need attention.', fieldErrors: parsed.error.flatten().fieldErrors }
        }
        if (browserOptionalTrackingConsent() === 'granted') {
          const explicit = extractFirstTouchFromSearch(window.location.search, { landing_path: '/epic' })
          if (explicit) data.set('epic_attribution', JSON.stringify(explicit))
        }
      }
      return await submitAssessment(prev, data)
    } catch {
      return { status: 'error', error: 'We could not connect. Your details are still here — please try again.' }
    } finally {
      submitting.current = false
    }
  }, initial)
  const started = useRef(false)
  const trackedLead = useRef<{ id: string; wait: Promise<boolean> } | null>(null)

  useEffect(() => {
    if (state?.status !== 'error') return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus()
  }, [state])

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
        // EPIC uses a fixed path with no customer data. Evergreen booking keeps
        // its existing full navigation to unload public trackers.
        window.location.assign(state.bookUrl)
      }
    })
    return () => { active = false }
  }, [state])

  function onStarted() {
    if (started.current) return
    if (epic && browserOptionalTrackingConsent() !== 'granted') return
    started.current = true
    captureEvent(EVENT.assessment_started, { surface })
    if (epic) captureEvent(EVENT.epic_scorecard_form_started, { surface: 'epic' })
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined
  const fieldProps = (name: keyof typeof values) => ({
    id: `${id}-${name}`,
    value: values[name],
    onChange: (value: string) => setValues((current) => ({ ...current, [name]: value })),
  })

  if (state?.status === 'success') {
    return <p role="status">Scorecard request received. <a href={state.bookUrl}>{epic ? 'Open your listener bonus' : 'Continue to booking'}</a>.</p>
  }

  return (
    <form ref={formRef} action={action} noValidate className="form" aria-busy={pending} onReset={(event) => event.preventDefault()} onSubmit={(event) => {
      if (submitting.current || pending) event.preventDefault()
      else submitting.current = true
    }}>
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
        {...fieldProps('website')}
        label={epic ? 'Business website' : 'Website'}
        name="website"
        placeholder={epic ? 'yourcompany.com' : 'marinosplumbing.com'}
        inputMode="url"
        autoComplete="url"
        error={fe?.website?.[0]}
        onFocus={onStarted}
      />
      <Field
        {...fieldProps('name')}
        label="Your name"
        name="name"
        placeholder="Mike Rivera"
        autoComplete="name"
        error={fe?.name?.[0]}
        onFocus={onStarted}
      />
      <Field
        {...fieldProps('email')}
        label={epic ? 'Where should we send the scorecard?' : 'Email'}
        name="email"
        type="email"
        placeholder="you@yourbusiness.com"
        autoComplete="email"
        inputMode="email"
        error={fe?.email?.[0]}
        onFocus={onStarted}
      />
      <Field
        {...fieldProps('phone')}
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
        {...fieldProps('businessName')}
        label="Business name"
        name="businessName"
        placeholder="Rivera Plumbing"
        autoComplete="organization"
        error={fe?.businessName?.[0]}
        onFocus={onStarted}
      />
      <label className="fl" htmlFor={`${id}-businessType`}>
        Trade
        <select
          id={`${id}-businessType`}
          name="businessType"
          className="input"
          required
          value={values.businessType}
          onChange={(event) => setValues((current) => ({ ...current, businessType: event.target.value }))}
          onFocus={onStarted}
          aria-label="Trade"
          aria-invalid={fe?.businessType?.[0] ? true : undefined}
          aria-describedby={fe?.businessType?.[0] ? `${id}-businessType-error` : undefined}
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
        {fe?.businessType?.[0] ? <div id={`${id}-businessType-error`} className="field-err">{fe.businessType[0]}</div> : null}
      </label>
      {!epic ? <label className="check-row">
        <input type="checkbox" name="smsConsent" value="on" />
        <span>
          Jason may text this mobile once with your Job Leak Score. Msg &amp; data rates may apply.
          Reply STOP to opt out.
        </span>
      </label> : null}
      {state?.status === 'error' ? (
        <p role="alert" tabIndex={-1} className="field-err">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn btn-l btn-ink">
        {pending ? (epic ? 'Sending your request…' : 'Reading your site…') : (epic ? 'Get My Free Scorecard + Bonus Kit' : 'Send me the scorecard')}
      </button>
      <p className="cap" style={{ textAlign: 'center' }}>
        {epic
          ? `No required sales call. Your kit is ready immediately after your request is saved. The scorecard lands in ${SCORECARD_DELIVERY_TIMING}.`
          : `The scorecard lands in ${SCORECARD_DELIVERY_TIMING}. After you send this, pick a 15-minute slot with Jason.`}
      </p>
      {epic ? <p className="cap">We use these details to prepare and deliver your requested scorecard. Submitting does not opt you into marketing email or SMS. <a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms</a></p> : null}
    </form>
  )
}

function Field({
  id,
  label,
  name,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
  error,
  value,
  onChange,
  onFocus,
}: {
  id: string
  label: string
  name: string
  type?: string
  placeholder?: string
  autoComplete?: string
  inputMode?: 'url' | 'email' | 'text' | 'tel'
  error?: string
  value: string
  onChange: (value: string) => void
  onFocus?: () => void
}) {
  return (
    <label className="fl" htmlFor={id}>
      {label}
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className="input"
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error ? <div id={`${id}-error`} className="field-err">{error}</div> : null}
    </label>
  )
}
