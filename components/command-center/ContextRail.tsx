'use client'

import { Shield } from 'lucide-react'
import type { Mode } from './CommandCenterShell'

interface Props {
  mode: Mode
  onModeChange: (m: Mode) => void
  compact?: boolean
}

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: 'live', label: 'Live data', desc: 'Real prospects & signals from your pipeline.' },
  { id: 'demo', label: 'Demo', desc: 'Seed data — safe to explore and share.' },
  { id: 'tutorial', label: 'Tutorial', desc: 'Step-by-step guided walkthrough.' },
]

export function ContextRail({ mode, onModeChange, compact }: Props) {
  return (
    <div className={`${compact ? 'px-4 py-4 flex gap-4 overflow-x-auto' : 'p-5 flex flex-col gap-4 h-full'}`}>
      {/* Mode cards */}
      <div className={compact ? 'flex gap-3 flex-shrink-0' : 'space-y-2'}>
        {!compact && (
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] mb-3" style={{ color: 'var(--cc-ink-2)' }}>
            Switch context
          </p>
        )}
        {MODES.map((m) => {
          const active = m.id === mode
          return (
            <button
              key={m.id}
              onClick={() => onModeChange(m.id)}
              className={`${compact ? 'flex-shrink-0 w-36' : 'w-full'} text-left p-3 rounded-xl transition-all`}
              style={{
                backgroundColor: 'var(--cc-surface)',
                outline: active ? `2px solid var(--cc-eyebrow)` : '2px solid transparent',
              }}
            >
              <p className="text-sm font-semibold" style={{ color: active ? 'var(--cc-eyebrow)' : 'var(--cc-ink)' }}>
                {m.label}
              </p>
              {!compact && (
                <p className="text-[11px] mt-1 leading-snug" style={{ color: 'var(--cc-ink-2)' }}>
                  {m.desc}
                </p>
              )}
            </button>
          )
        })}
      </div>

      {/* HITL guardrail card */}
      <div
        className={`${compact ? 'flex-shrink-0 w-72' : 'mt-auto'} rounded-xl p-4`}
        style={{ backgroundColor: 'var(--cc-ghost-tint)', outline: '1px solid var(--cc-eyebrow)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-4 h-4" style={{ color: 'var(--cc-eyebrow)' }} />
          <p className="text-xs font-bold" style={{ color: 'var(--cc-eyebrow)' }}>Manual review mode</p>
        </div>
        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--cc-ink-2)' }}>
          Every AI output requires your approval before anything leaves the system. No emails send, no content publishes, no spend occurs without a human action.
        </p>
      </div>
    </div>
  )
}
