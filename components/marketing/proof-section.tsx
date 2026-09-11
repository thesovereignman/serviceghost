import type { ReactNode } from 'react'

export type ProofKind = 'process' | 'case-study' | 'demo' | 'metric'

/**
 * Drop-in proof slot. Do not render empty case-study or metric placeholders
 * in production — only process/demo until real install evidence exists.
 */
export function ProofSection({
  type,
  eyebrow = 'How the work actually runs',
  heading,
  children,
}: {
  type: ProofKind
  eyebrow?: string
  heading: string
  children: ReactNode
}) {
  if ((type === 'case-study' || type === 'metric') && !children) return null

  return (
    <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72, borderBottom: '1.5px solid var(--sg-ink)' }}>
      <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
        {eyebrow}
      </div>
      <h2
        style={{
          fontSize: 'clamp(27px, 3.4vw, 38px)',
          lineHeight: 1.08,
          letterSpacing: '-0.015em',
          margin: '0 0 12px',
          maxWidth: '24ch',
        }}
      >
        {heading}
      </h2>
      <p style={{ fontSize: 14, color: 'var(--sg-muted)', margin: '0 0 28px', maxWidth: '58ch' }}>
        Process target — not a customer result. Real install proof ships here when we have it.
      </p>
      {children}
    </section>
  )
}

export const PROCESS_PROOF = {
  launchChecklist: [
    ['Intake', 'Access to GoHighLevel, domain/DNS, phone numbers, calendar, and after-hours rules.'],
    ['Capture site', 'Mobile-first lead-capture site installed in the client GHL — forms to CRM, calendar-ready booking.'],
    ['Phone path', 'Missed-call text-back, after-hours answering, and estimate follow-up wired to the same CRM.'],
    ['Go-live', 'Target: live within 72 business hours of required intake and access — or we work free until it is.'],
  ] as const,
  missedCallFlow: [
    'Call missed or after hours.',
    'Ghost answers or texts back, qualifies, and offers a booking or callback.',
    'Job lands in the client CRM and calendar.',
    'Owner/crew get the handoff — not a voicemail pile.',
  ] as const,
  estimateFlow: [
    'Estimate sent, then sits.',
    'Follow-up sequence asks for a decision or a callback.',
    'Reply books into the calendar or flags the owner.',
    'Already-acquired demand stays in the pipeline.',
  ] as const,
}
