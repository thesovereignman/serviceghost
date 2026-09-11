'use client'

import { useActionState, useEffect, useRef } from 'react'
import { submitAssessment, type AssessmentState } from '@/app/(marketing)/assessment/actions'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { captureEvent, identifyEmail } from '@/lib/analytics/posthog'
import { ATTRIBUTION_FIELDS, type Attribution } from '@/lib/analytics/attribution'
import { persistClientAttribution } from '@/lib/analytics/attribution-client'
import { FUNNEL_EVENTS } from '@/lib/analytics/funnel'

const initial: AssessmentState = null

/** Three-field scorecard form — Website, Name, Email. Attribution is hidden. */
export function AssessmentForm({
  surface = 'page',
}: {
  surface?: 'page' | 'landing'
}) {
  const [state, action, pending] = useActionState(submitAssessment, initial)
  const started = useRef(false)

  function currentAttrs(): Attribution {
    return persistClientAttribution({
      scorecard_variant: surface === 'landing' ? 'homepage-wedge' : 'assessment-page',
    })
  }

  useEffect(() => {
    if (state?.status !== 'success' || state.email === 'ok') return
    const attrs = persistClientAttribution({
      scorecard_variant: surface === 'landing' ? 'homepage-wedge' : 'assessment-page',
    })
    identifyEmail(state.email, { website: state.website })
    captureEvent(FUNNEL_EVENTS.scorecard_submitted, {
      surface,
      website: state.website,
      trade: attrs.trade,
      geo: attrs.geo,
      problem: attrs.problem,
      landing_page: attrs.landing_page,
      campaign: attrs.latest_touch_campaign || attrs.first_touch_campaign,
      lead_source: attrs.latest_touch_source || attrs.first_touch_source,
      scorecard_variant: attrs.scorecard_variant,
      offer: 'job-leak-scorecard',
      price: 0,
    })
  }, [state, surface])

  function onStarted() {
    if (started.current) return
    started.current = true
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
    for (const name of ATTRIBUTION_FIELDS) {
      const input = form.elements.namedItem(name)
      if (input instanceof HTMLInputElement) input.value = attrs[name] ?? ''
    }
  }

  if (state?.status === 'success') {
    if (surface === 'landing') {
      return (
        <div style={{ textAlign: 'center', padding: '14px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <GhostMark size={28} />
          </div>
          <div
            style={{
              fontFamily: 'var(--sg-font-serif)',
              fontSize: 28,
              lineHeight: 1.12,
              marginBottom: 8,
            }}
          >
            The ghost is on it.
          </div>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>
            Your scan lands within a day, sent to {state.email}.
          </p>
        </div>
      )
    }

    return (
      <div
        style={{
          border: '1.5px solid var(--sg-ink)',
          background: 'var(--sg-paper)',
          padding: '34px 30px',
        }}
      >
        <div
          className="sg-eyebrow"
          style={{ color: 'var(--sg-madder)', marginBottom: 16, letterSpacing: '0.1em' }}
        >
          Scan queued
        </div>
        <div
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 30,
            lineHeight: 1.12,
            letterSpacing: '-0.01em',
            marginBottom: 14,
          }}
        >
          The ghost is reading {state.website} now.
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', margin: '0 0 20px' }}>
          A person reads it before it leaves. The report lands at{' '}
          <strong style={{ fontWeight: 500, color: 'var(--sg-ink)' }}>{state.email}</strong> within a day.
        </p>
        <div
          style={{
            borderTop: '1px solid var(--sg-rule)',
            paddingTop: 16,
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11,
            lineHeight: 1.7,
            color: 'var(--sg-muted)',
          }}
        >
          Nothing else to do. We don&apos;t call.
        </div>
      </div>
    )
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
          marginBottom: surface === 'landing' ? 22 : 24,
        }}
      >
        Three fields. That&apos;s the whole form.
      </div>
      <form
        action={action}
        noValidate
        onSubmit={(e) => fillAttribution(e.currentTarget)}
      >
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden style={{ display: 'none' }} />
        {ATTRIBUTION_FIELDS.map((name) => (
          <input key={name} type="hidden" name={name} defaultValue="" />
        ))}
        <Field
          label="Website"
          name="website"
          placeholder="marinosplumbing.com"
          inputMode="url"
          autoComplete="url"
          mono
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
          label="Where to send it"
          name="email"
          type="email"
          placeholder="marlene@bayridgehvac.com"
          autoComplete="email"
          mono
          error={fe?.email?.[0]}
          last
          onFocus={onStarted}
        />
        {state?.status === 'error' && !fe ? (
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
          {pending ? 'Reading your site…' : 'Send me the Scorecard'}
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
        {surface === 'landing'
          ? "We don't spam you. One report, then silence unless you reply — or book a Launch Call when you want the fix installed."
          : "We don't call. We don't sell your address. One report, then silence unless you reply."}
      </div>
    </>
  )
}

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
}) {
  return (
    <label style={{ display: 'block', marginBottom: last ? 24 : 18 }}>
      <span
        style={{
          display: 'block',
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 'clamp(11px, calc(12.53px - 0.137vw), 12px)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
          marginBottom: 7,
        }}
      >
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        className={mono ? 'sg-input' : 'sg-input sg-input-name'}
        required
        onFocus={onFocus}
      />
      {error ? (
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11.5,
            lineHeight: 1.5,
            color: 'var(--sg-madder)',
            marginTop: 7,
          }}
        >
          {error}
        </div>
      ) : null}
    </label>
  )
}
