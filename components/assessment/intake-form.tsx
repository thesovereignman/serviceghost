'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState } from 'react'
import { submitScorecardIntake, type AssessmentState } from '@/app/(marketing)/assessment/actions'
import { IntakeVerification } from '@/components/assessment/intake-verification'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { captureEvent, identifyEmail } from '@/lib/analytics/posthog'
import { ATTRIBUTION_FIELDS, type Attribution } from '@/lib/analytics/attribution'
import { persistClientAttribution } from '@/lib/analytics/attribution-client'
import { FUNNEL_EVENTS } from '@/lib/analytics/funnel'
import { OFFER } from '@/lib/commerce/offer'

const initial: AssessmentState = null

type Surface = 'page' | 'landing' | 'hero'

/**
 * Durable scorecard intake form (1ae2369) — Website, Name, Email and where the
 * business is based (docs/email/SES-RULES.md C10: only a US business gets the
 * scorecard email's booking CTA and reminders; anyone else gets the scorecard
 * alone). Rendered only when the intake is ready; otherwise pages keep main's form.
 * Analytics keep main's event names (assessment_started / assessment_submitted)
 * and the stable offer key, so existing PostHog funnels keep counting.
 * The optional reminder request appears only when reminders are enabled (D7).
 */
export function AssessmentIntakeForm({
  surface = 'page',
  remindersEnabled = false,
}: {
  surface?: Surface
  remindersEnabled?: boolean
}) {
  const [state, action, pending] = useActionState(submitScorecardIntake, initial)
  const [fields, setFields] = useState({ website: '', name: '', email: '', country: '' })
  const [reminderRequested, setReminderRequested] = useState(false)
  const started = useRef(false)
  const requestKey = useRef<string | null>(null)

  function currentAttrs(): Attribution {
    return persistClientAttribution({
      scorecard_variant: surface === 'page' ? 'assessment-page' : 'homepage-wedge',
    })
  }

  useEffect(() => {
    if (state?.status !== 'success' || state.email === 'ok') return
    identifyEmail(state.email, { website: state.website })
    captureEvent('assessment_submitted', { surface, website: state.website })
    const attrs = persistClientAttribution({
      scorecard_variant: surface === 'page' ? 'assessment-page' : 'homepage-wedge',
    })
    captureEvent(FUNNEL_EVENTS.scorecard_submitted, {
      surface,
      trade: attrs.trade,
      geo: attrs.geo,
      problem: attrs.problem,
      landing_page: attrs.landing_page,
      campaign: attrs.latest_touch_campaign || attrs.first_touch_campaign,
      lead_source: attrs.latest_touch_source || attrs.first_touch_source,
      scorecard_variant: attrs.scorecard_variant,
      offer: OFFER.scorecard.analyticsOffer,
      price: OFFER.scorecard.price,
    })
  }, [state, surface])

  function onStarted() {
    if (started.current) return
    started.current = true
    captureEvent('assessment_started', { surface })
    const attrs = currentAttrs()
    captureEvent(FUNNEL_EVENTS.scorecard_started, {
      surface,
      trade: attrs.trade,
      geo: attrs.geo,
      problem: attrs.problem,
      scorecard_variant: attrs.scorecard_variant,
    })
  }

  function fillAttribution(form: HTMLFormElement) {
    const attrs = currentAttrs()
    requestKey.current ??= crypto.randomUUID()
    const keyInput = form.elements.namedItem('requestKey')
    if (keyInput instanceof HTMLInputElement) keyInput.value = requestKey.current
    for (const name of ATTRIBUTION_FIELDS) {
      const input = form.elements.namedItem(name)
      if (input instanceof HTMLInputElement) input.value = attrs[name] ?? ''
    }
  }

  if (state?.status === 'success') {
    return <div role="status" style={{ border: '1.5px solid var(--sg-ink)', background: 'var(--sg-paper)', padding: 30 }}>
      <GhostMark size={28} />
      <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', margin: '20px 0 14px' }}>Request received</div>
      <h2 style={{ fontSize: 30, lineHeight: 1.12, margin: '0 0 16px' }}>Your scorecard is in progress.</h2>
      <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--sg-muted)' }}>We will email your private result when it is ready. If a check needs more evidence, we will make that clear.</p>
      {/* ph-no-capture: the private link must never reach analytics autocapture (P18). */}
      {state.resultUrl && <Link href={state.resultUrl} prefetch={false} className="sg-btn sg-btn-primary ph-no-capture" style={{ marginTop: 16, padding: '14px 20px', minHeight: 44 }}>View my scorecard status →</Link>}
      {remindersEnabled && <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--sg-muted)', marginTop: 20 }}>Requested booking reminders? Check your inbox for a separate confirmation. No reminders start until you confirm.</p>}
    </div>
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <>
      <div
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
          borderBottom: '1.5px solid var(--sg-ink)',
          paddingBottom: 10,
          marginBottom: surface === 'page' ? 24 : 22,
        }}
      >
        Four fields. That&apos;s the whole form.
      </div>
      <form
        action={action}
        noValidate
        onSubmit={(e) => fillAttribution(e.currentTarget)}
      >
        <input type="hidden" name="requestKey" defaultValue="" />
        <input type="hidden" name="surface" value={surface} />
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden style={{ display: 'none' }} />
        {ATTRIBUTION_FIELDS.map((name) => (
          <input key={name} type="hidden" name={name} defaultValue="" />
        ))}
        <Field
          label="Website"
          name="website"
          value={fields.website}
          onChange={(value) => setFields((current) => ({ ...current, website: value }))}
          placeholder="yourbusiness.com"
          inputMode="url"
          autoComplete="url"
          mono
          error={fe?.website?.[0]}
          onFocus={onStarted}
        />
        <Field
          label="Your name"
          name="name"
          value={fields.name}
          onChange={(value) => setFields((current) => ({ ...current, name: value }))}
          placeholder="Your name"
          autoComplete="name"
          error={fe?.name?.[0]}
          onFocus={onStarted}
        />
        <Field
          label="Where to send it"
          name="email"
          value={fields.email}
          onChange={(value) => setFields((current) => ({ ...current, email: value }))}
          type="email"
          placeholder="you@yourbusiness.com"
          autoComplete="email"
          mono
          error={fe?.email?.[0]}
          onFocus={onStarted}
        />
        <label style={{ display: 'block', marginBottom: 24 }}>
          <span style={LABEL_STYLE}>Where is your business based?</span>
          <select
            name="country"
            className="sg-input sg-input-name"
            required
            value={fields.country}
            aria-invalid={Boolean(fe?.country?.[0])}
            aria-describedby={fe?.country?.[0] ? 'country-error' : undefined}
            onFocus={onStarted}
            onChange={(event) => setFields((current) => ({ ...current, country: event.target.value }))}
          >
            <option value="" disabled>Choose one</option>
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="other">Somewhere else</option>
          </select>
          {fe?.country?.[0] ? <div id="country-error" role="alert" style={ERROR_STYLE}>{fe.country[0]}</div> : null}
        </label>
        {remindersEnabled && fields.country === 'US' && (
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, margin: '0 0 22px', fontSize: 13.5, lineHeight: 1.6 }}>
            <input type="checkbox" name="reminderConsent" value="true" checked={reminderRequested} onChange={(event) => setReminderRequested(event.target.checked)} style={{ marginTop: 5, accentColor: 'var(--sg-madder)' }} />
            <span>Optional: send me up to two reminders to book my free {OFFER.scorecard.explanatoryName}. I will confirm by email first, and can stop at any time.</span>
          </label>
        )}
        <IntakeVerification resetAfterError={state?.status === 'error' ? state : null} />
        {state?.status === 'error' ? (
          <p role="alert" style={{ fontSize: 13.5, color: 'var(--sg-danger)', margin: '0 0 12px' }}>
            {state.error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="sg-btn sg-btn-primary"
          style={{ width: '100%', padding: 17, marginTop: 6 }}
        >
          {pending ? 'Saving your request…' : 'Get my free scorecard'}
        </button>
      </form>
      <div
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 11,
          lineHeight: 1.7,
          color: 'var(--sg-muted)',
          marginTop: 16,
        }}
      >
        By requesting the scorecard, you ask Service Ghost to email your results and assessment logistics. We do not sell your address. <Link href="/privacy">Privacy policy</Link>.
      </div>
    </>
  )
}

const LABEL_STYLE = {
  display: 'block',
  fontFamily: 'var(--sg-font-mono)',
  fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--sg-muted)',
  marginBottom: 7,
} as const

const ERROR_STYLE = {
  fontFamily: 'var(--sg-font-mono)',
  fontSize: 11.5,
  lineHeight: 1.5,
  color: 'var(--sg-madder)',
  marginTop: 7,
} as const

function Field({
  label,
  name,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
  mono,
  error,
  last,
  onFocus,
  value,
  onChange,
}: {
  label: string
  name: string
  type?: string
  placeholder?: string
  autoComplete?: string
  inputMode?: 'url' | 'email' | 'text'
  mono?: boolean
  error?: string
  last?: boolean
  onFocus?: () => void
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label style={{ display: 'block', marginBottom: last ? 24 : 18 }}>
      <span style={LABEL_STYLE}>{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className={mono ? 'sg-input' : 'sg-input sg-input-name'}
        required
        maxLength={name === 'website' ? 253 : name === 'email' ? 200 : 120}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        onFocus={onFocus}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <div id={`${name}-error`} role="alert" style={ERROR_STYLE}>
          {error}
        </div>
      ) : null}
    </label>
  )
}
