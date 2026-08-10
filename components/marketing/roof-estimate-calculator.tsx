'use client'

import { useActionState, useEffect, useRef, useState, useTransition } from 'react'
import {
  COMPLEXITY_OPTIONS,
  MATERIAL_OPTIONS,
  SIZE_OPTIONS,
  confidenceCopy,
  estimateRoofReplacement,
  formatUsd,
  type Complexity,
  type Material,
  type SizeBand,
} from '@/lib/roof-estimate/pricing'
import {
  submitRoofEstimateLead,
  type RoofEstimateLeadState,
} from '@/app/(marketing)/tools/roof-estimate/actions'
import { captureEvent } from '@/lib/analytics/posthog'

const STEPS = [
  'Address',
  'Size',
  'Material',
  'Shape',
  'Range',
  'Book',
] as const

type Step = 0 | 1 | 2 | 3 | 4 | 5

const initialLead: RoofEstimateLeadState = null

export function RoofEstimateCalculator({
  demoBrand = 'Gulf Coast Roof Co',
}: {
  demoBrand?: string
}) {
  const [step, setStep] = useState<Step>(0)
  const [address, setAddress] = useState('')
  const [sizeBand, setSizeBand] = useState<SizeBand>('typical')
  const [material, setMaterial] = useState<Material>('architectural')
  const [complexity, setComplexity] = useState<Complexity>('simple')
  const [stories, setStories] = useState<1 | 2 | 3>(1)
  const [knownSquares, setKnownSquares] = useState('')
  const [pendingNav, startNav] = useTransition()
  const started = useRef(false)
  const [leadState, action, pending] = useActionState(submitRoofEstimateLead, initialLead)

  const squaresNum = knownSquares.trim() ? Number(knownSquares) : undefined
  const estimate = estimateRoofReplacement({
    sizeBand,
    material,
    complexity,
    stories,
    knownSquares:
      squaresNum && Number.isFinite(squaresNum) && squaresNum > 0 ? squaresNum : undefined,
  })
  const conf = confidenceCopy(estimate.confidence)

  useEffect(() => {
    if (leadState?.status !== 'success' || leadState.email === 'ok') return
    captureEvent('roof_estimate_submitted', {
      intent: leadState.intent,
      low: leadState.low,
      high: leadState.high,
    })
  }, [leadState])

  function markStarted() {
    if (started.current) return
    started.current = true
    captureEvent('roof_estimate_started', { surface: 'tools' })
  }

  function go(next: Step) {
    markStarted()
    startNav(() => setStep(next))
  }

  if (leadState?.status === 'success' && leadState.email !== 'ok') {
    return (
      <div
        style={{
          border: '1.5px solid var(--sg-ink)',
          background: 'var(--sg-paper)',
          padding: '34px 30px',
        }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 14 }}>
          {leadState.intent === 'contractor' ? 'Demo request in' : 'Inspection request in'}
        </div>
        <h2
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 34,
            lineHeight: 1.1,
            margin: '0 0 12px',
          }}
        >
          {leadState.intent === 'contractor'
            ? 'We’ll walk you through the widget.'
            : 'You’re on the list for an inspection.'}
        </h2>
        <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>
          {leadState.intent === 'contractor'
            ? `We emailed ${leadState.email}. Expect a short note with the embed path and pricing.`
            : `Ballpark ${formatUsd(leadState.low)}–${formatUsd(leadState.high)} saved. ${demoBrand} will confirm a window at ${leadState.email}.`}
        </p>
      </div>
    )
  }

  return (
    <div
      style={{
        border: '1.5px solid var(--sg-ink)',
        background: 'var(--sg-paper)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 12,
          padding: '14px 18px',
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <div className="sg-eyebrow" style={{ margin: 0 }}>
          {demoBrand} · live demo
        </div>
        <div
          className="sg-mono"
          style={{ fontSize: 11, letterSpacing: '0.08em', color: 'var(--sg-muted)' }}
        >
          {STEPS[step]} · {step + 1}/{STEPS.length}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
        aria-hidden
      >
        {STEPS.map((label, i) => (
          <div
            key={label}
            title={label}
            style={{
              padding: '8px 4px',
              textAlign: 'center',
              fontFamily: 'var(--sg-font-mono)',
              fontSize: 10,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: i === step ? 'var(--sg-ink)' : 'var(--sg-muted)',
              background: i === step ? 'var(--sg-raised)' : 'transparent',
              borderRight: i < 5 ? '1px solid var(--sg-rule)' : undefined,
            }}
          >
            {i + 1}
          </div>
        ))}
      </div>

      <div style={{ padding: '28px 24px 24px', minHeight: 320 }}>
        {step === 0 && (
          <StepShell
            title="Where’s the roof?"
            body="Street address is enough for a ballpark. Satellite measuring comes later — this demo prices from your answers."
          >
            <label className="sg-label" htmlFor="roof-address">
              Job site address
            </label>
            <input
              id="roof-address"
              className="sg-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="1842 Palm Ave, Tampa, FL"
              autoComplete="street-address"
            />
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <button
                type="button"
                className="sg-btn sg-btn-primary"
                disabled={address.trim().length < 5 || pendingNav}
                onClick={() => go(1)}
              >
                Continue
              </button>
            </div>
          </StepShell>
        )}

        {step === 1 && (
          <StepShell
            title="How big is the house?"
            body="Pick a living-area band. Or drop an exact roofing-square count if you already have a report."
          >
            <div
              style={{
                display: 'grid',
                gap: 8,
                gridTemplateColumns: '1fr',
              }}
            >
              {SIZE_OPTIONS.map((opt) => (
                <Choice
                  key={opt.id}
                  selected={sizeBand === opt.id}
                  label={opt.label}
                  hint={opt.hint}
                  onClick={() => setSizeBand(opt.id)}
                />
              ))}
            </div>
            <label className="sg-label" htmlFor="known-squares" style={{ marginTop: 18 }}>
              Know the squares? (optional)
            </label>
            <input
              id="known-squares"
              className="sg-input"
              inputMode="decimal"
              value={knownSquares}
              onChange={(e) => setKnownSquares(e.target.value.replace(/[^\d.]/g, ''))}
              placeholder="e.g. 28"
            />
            <NavRow onBack={() => go(0)} onNext={() => go(2)} />
          </StepShell>
        )}

        {step === 2 && (
          <StepShell title="Material package" body="Contractor sets these rates. Demo uses Tampa installed averages.">
            <div style={{ display: 'grid', gap: 8 }}>
              {MATERIAL_OPTIONS.map((opt) => (
                <Choice
                  key={opt.id}
                  selected={material === opt.id}
                  label={opt.label}
                  hint={opt.hint}
                  onClick={() => setMaterial(opt.id)}
                />
              ))}
            </div>
            <NavRow onBack={() => go(1)} onNext={() => go(3)} />
          </StepShell>
        )}

        {step === 3 && (
          <StepShell
            title="Roof shape & stories"
            body="Complexity and height move labor more than most homeowners expect."
          >
            <div style={{ display: 'grid', gap: 8, marginBottom: 18 }}>
              {COMPLEXITY_OPTIONS.map((opt) => (
                <Choice
                  key={opt.id}
                  selected={complexity === opt.id}
                  label={opt.label}
                  hint={opt.hint}
                  onClick={() => setComplexity(opt.id)}
                />
              ))}
            </div>
            <div className="sg-label">Stories</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="sg-btn"
                  onClick={() => setStories(n)}
                  style={{
                    minWidth: 56,
                    background: stories === n ? 'var(--sg-ink)' : 'var(--sg-raised)',
                    color: stories === n ? 'var(--sg-paper)' : 'var(--sg-ink)',
                    border: '1.5px solid var(--sg-ink)',
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
            <NavRow onBack={() => go(2)} onNext={() => go(4)} nextLabel="See my range" />
          </StepShell>
        )}

        {step === 4 && (
          <StepShell
            title="Your ballpark"
            body={estimate.disclaimer}
          >
            <div
              style={{
                border: '1.5px solid var(--sg-ink)',
                padding: '22px 20px',
                background: 'var(--sg-raised)',
                marginBottom: 18,
              }}
            >
              <div className="sg-eyebrow" style={{ marginBottom: 8 }}>
                Estimated replacement
              </div>
              <div
                style={{
                  fontFamily: 'var(--sg-font-serif)',
                  fontSize: 'clamp(36px, 6vw, 52px)',
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                }}
              >
                {formatUsd(estimate.low)}–{formatUsd(estimate.high)}
              </div>
              <div style={{ marginTop: 10, fontSize: 14, color: 'var(--sg-muted)' }}>
                Midpoint ~{formatUsd(estimate.mid)} · ~{estimate.squares} squares · {conf.label}
              </div>
            </div>
            <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--sg-muted)', margin: '0 0 12px' }}>
              {conf.body}
            </p>
            <ul style={{ margin: '0 0 8px', paddingLeft: 18, fontSize: 14, lineHeight: 1.55 }}>
              {estimate.drivers.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <NavRow onBack={() => go(3)} onNext={() => go(5)} nextLabel="Book an inspection" />
          </StepShell>
        )}

        {step === 5 && (
          <StepShell
            title="Lock in the inspection"
            body="Demo captures the lead for Service Ghost ops. On a real install this posts to the contractor’s CRM."
          >
            <form action={action} style={{ display: 'grid', gap: 12 }}>
              <input type="hidden" name="address" value={address} />
              <input type="hidden" name="sizeBand" value={sizeBand} />
              <input type="hidden" name="material" value={material} />
              <input type="hidden" name="complexity" value={complexity} />
              <input type="hidden" name="stories" value={stories} />
              <input type="hidden" name="knownSquares" value={knownSquares} />
              <input type="hidden" name="intent" value="homeowner" />
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden
                style={{ position: 'absolute', left: -9999, height: 0, width: 0, opacity: 0 }}
              />

              <Field label="Name" name="name" placeholder="Alex Rivera" autoComplete="name" />
              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="alex@email.com"
                autoComplete="email"
              />
              <Field
                label="Phone"
                name="phone"
                type="tel"
                placeholder="(813) 555-0142"
                autoComplete="tel"
              />

              {leadState?.status === 'error' && (
                <p style={{ color: 'var(--sg-danger)', fontSize: 14, margin: 0 }}>
                  {leadState.error}
                </p>
              )}

              <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                <button type="button" className="sg-btn sg-btn-ghost" onClick={() => go(4)}>
                  Back
                </button>
                <button type="submit" className="sg-btn sg-btn-primary" disabled={pending}>
                  {pending ? 'Sending…' : 'Request inspection'}
                </button>
              </div>
            </form>
          </StepShell>
        )}
      </div>
    </div>
  )
}

export function ContractorInterestForm() {
  const [state, action, pending] = useActionState(submitRoofEstimateLead, initialLead)

  if (state?.status === 'success' && state.email !== 'ok') {
    return (
      <div style={{ border: '1.5px solid var(--sg-ink)', padding: '28px 24px', background: 'var(--sg-paper)' }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 10 }}>
          You’re in
        </div>
        <h3 style={{ fontFamily: 'var(--sg-font-serif)', fontSize: 28, margin: '0 0 8px' }}>
          Demo notes are on the way.
        </h3>
        <p style={{ margin: 0, color: 'var(--sg-muted)', fontSize: 15, lineHeight: 1.55 }}>
          Sent to {state.email}. We’ll show the embed on your site — no CRM swap required.
        </p>
      </div>
    )
  }

  return (
    <form
      action={action}
      style={{
        border: '1.5px solid var(--sg-ink)',
        padding: '28px 24px',
        background: 'var(--sg-paper)',
        display: 'grid',
        gap: 12,
      }}
    >
      <input type="hidden" name="intent" value="contractor" />
      <input type="hidden" name="address" value="contractor-demo" />
      <input type="hidden" name="sizeBand" value="typical" />
      <input type="hidden" name="material" value="architectural" />
      <input type="hidden" name="complexity" value="simple" />
      <input type="hidden" name="stories" value="1" />
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ position: 'absolute', left: -9999, height: 0, width: 0, opacity: 0 }}
      />

      <Field label="Your name" name="name" placeholder="Jordan Lee" autoComplete="name" />
      <Field
        label="Work email"
        name="email"
        type="email"
        placeholder="jordan@yourroofingco.com"
        autoComplete="email"
      />
      <Field label="Phone" name="phone" type="tel" placeholder="(813) 555-0199" autoComplete="tel" />
      <Field
        label="Company website"
        name="website"
        placeholder="yourroofingco.com"
        autoComplete="url"
      />

      {state?.status === 'error' && (
        <p style={{ color: 'var(--sg-danger)', fontSize: 14, margin: 0 }}>{state.error}</p>
      )}

      <button type="submit" className="sg-btn sg-btn-primary" disabled={pending} style={{ marginTop: 6 }}>
        {pending ? 'Sending…' : 'Get the widget demo'}
      </button>
    </form>
  )
}

function StepShell({
  title,
  body,
  children,
}: {
  title: string
  body: string
  children: React.ReactNode
}) {
  return (
    <div>
      <h2
        style={{
          fontFamily: 'var(--sg-font-serif)',
          fontSize: 'clamp(28px, 4vw, 36px)',
          lineHeight: 1.08,
          margin: '0 0 10px',
        }}
      >
        {title}
      </h2>
      <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--sg-muted)', margin: '0 0 22px', maxWidth: '52ch' }}>
        {body}
      </p>
      {children}
    </div>
  )
}

function Choice({
  selected,
  label,
  hint,
  onClick,
}: {
  selected: boolean
  label: string
  hint: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        textAlign: 'left',
        padding: '14px 16px',
        border: '1.5px solid var(--sg-ink)',
        background: selected ? 'var(--sg-ink)' : 'var(--sg-paper)',
        color: selected ? 'var(--sg-paper)' : 'var(--sg-ink)',
        cursor: 'pointer',
      }}
    >
      <div style={{ fontSize: 15, fontWeight: 550 }}>{label}</div>
      <div style={{ fontSize: 13, opacity: 0.75, marginTop: 2 }}>{hint}</div>
    </button>
  )
}

function NavRow({
  onBack,
  onNext,
  nextLabel = 'Continue',
}: {
  onBack: () => void
  onNext: () => void
  nextLabel?: string
}) {
  return (
    <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
      <button type="button" className="sg-btn sg-btn-ghost" onClick={onBack}>
        Back
      </button>
      <button type="button" className="sg-btn sg-btn-primary" onClick={onNext}>
        {nextLabel}
      </button>
    </div>
  )
}

function Field({
  label,
  name,
  type = 'text',
  placeholder,
  autoComplete,
}: {
  label: string
  name: string
  type?: string
  placeholder?: string
  autoComplete?: string
}) {
  return (
    <div>
      <label className="sg-label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className="sg-input"
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
      />
    </div>
  )
}
