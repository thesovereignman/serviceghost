'use client'

import { AlertTriangle } from 'lucide-react'
import type { Report } from '@/lib/command-center/schema'

interface Props {
  report: Report
}

export function ModuleReports({ report }: Props) {
  return (
    <div className="space-y-4 max-w-2xl">
      <div
        className="rounded-2xl p-5"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
      >
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-1" style={{ color: 'var(--cc-eyebrow)' }}>
          Weekly Brief
        </p>
        <p className="text-xs mb-4" style={{ color: 'var(--cc-ink-2)' }}>{report.period}</p>

        <Section title="Recommendation">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--cc-ink)' }}>
            {report.recommendation}
          </p>
        </Section>

        <Section title="Source Evidence">
          <ul className="space-y-1.5">
            {report.sourceEvidence.map((e, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[10px] font-bold mt-0.5 flex-shrink-0" style={{ color: 'var(--cc-eyebrow)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--cc-ink-2)' }}>{e}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Campaign Summary">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--cc-ink)' }}>
            {report.campaignSummary}
          </p>
        </Section>

        {/* Publishing warning */}
        <div
          className="rounded-xl p-4 flex items-start gap-3"
          style={{ backgroundColor: 'var(--cc-attention-bg)', outline: '1px solid var(--cc-attention)' }}
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--cc-attention)' }} />
          <div>
            <p className="text-xs font-bold mb-1" style={{ color: 'var(--cc-attention)' }}>
              Manual Publishing Required
            </p>
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--cc-ink)' }}>
              {report.publishingWarning}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] mb-2" style={{ color: 'var(--cc-ink-2)' }}>
        {title}
      </p>
      {children}
    </div>
  )
}
