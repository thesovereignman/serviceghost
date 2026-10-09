'use client'

import { useActionState, useEffect, useRef, useState, type FormEvent } from 'react'
import { submitHeroAssessment, type AssessmentState } from '@/app/(marketing)/assessment/actions'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { captureEvent, getVisitorDistinctId, identifyEmail } from '@/lib/analytics/posthog'

const initial: AssessmentState = null

/** Hero capture — two-step URL → email (Aug Landing Page). */
export function HeroScanForm() {
  const [step, setStep] = useState<'url' | 'email'>('url')
  const [domain, setDomain] = useState('')
  const [clientErr, setClientErr] = useState('')
  const [state, action, pending] = useActionState(submitHeroAssessment, initial)
  const started = useRef(false)

  useEffect(() => {
    if (state?.status !== 'success' || state.email === 'ok') return
    identifyEmail(state.email, { website: state.website })
    // assessment_submitted is captured server-side under this visitor's distinct_id
  }, [state])

  function onStarted() {
    if (started.current) return
    started.current = true
    captureEvent('assessment_started', { surface: 'hero' })
  }

  if (state?.status === 'success') {
    return (
      <div style={{ textAlign: 'center', padding: '10px 0' }}>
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

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    setClientErr('')
    if (step === 'url') {
      e.preventDefault()
      const fd = new FormData(e.currentTarget)
      const raw = String(fd.get('website') || '')
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/.*$/, '')
      if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(raw) || raw.includes('..')) {
        setClientErr(
          "That doesn't look like a full business address — include the domain, e.g. marinosplumbing.com"
        )
        return
      }
      setDomain(raw)
      setStep('email')
    }
  }

  const err = clientErr || (state?.status === 'error' ? state.error : '')

  return (
    <>
      <form
        action={step === 'email' ? action : undefined}
        onSubmit={(e) => {
          const input = e.currentTarget.querySelector<HTMLInputElement>('input[name="ph_distinct_id"]')
          if (input) input.value = getVisitorDistinctId()
          onSubmit(e)
        }}
        noValidate
        style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}
      >
        <input type="hidden" name="ph_distinct_id" defaultValue="" />
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" style={{ display: 'none' }} />
        {step === 'url' ? (
          <label style={{ flex: '1 1 260px', minWidth: 0, display: 'block' }}>
            <span className="sg-label">Your business website</span>
            <input
              name="website"
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder="marinosplumbing.com"
              className="sg-input"
              required
              onFocus={onStarted}
            />
          </label>
        ) : (
          <>
            <input type="hidden" name="website" value={domain} />
            <label style={{ flex: '1 1 260px', minWidth: 0, display: 'block' }}>
              <span className="sg-label">Where to send it</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@yourbusiness.com"
                className="sg-input"
                required
                autoFocus
                onFocus={onStarted}
              />
            </label>
          </>
        )}
        <button type="submit" disabled={pending} className="sg-btn sg-btn-primary sg-scan-submit" style={{ padding: '16px 22px', whiteSpace: 'nowrap' }}>
          {pending ? 'Reading your site…' : 'Scan my business'}
        </button>
      </form>
      {err ? (
        <p role="alert" style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-danger)', margin: '12px 0 0' }}>
          {err}
        </p>
      ) : null}
      {step === 'url' && !err ? (
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11,
            lineHeight: 1.7,
            color: 'var(--sg-muted)',
            marginTop: 14,
          }}
        >
          Free Job Leak Scorecard. Send your website and get your Job Leak Score and top 3 leaks — within a day.
          Then fix them with Jason in a free 15-minute call.
        </div>
      ) : null}
      {step === 'email' && !err ? (
        <div
          style={{
            fontFamily: 'var(--sg-font-mono)',
            fontSize: 11,
            lineHeight: 1.7,
            color: 'var(--sg-muted)',
            marginTop: 14,
          }}
        >
          Your Job Leak Scorecard is queued — {domain}. Real notes on your site and capture gaps, within a
          day.
        </div>
      ) : null}
    </>
  )
}
