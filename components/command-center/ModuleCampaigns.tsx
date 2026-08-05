'use client'

import { Target, Tag } from 'lucide-react'
import type { Campaign, Guardrail } from '@/lib/command-center/schema'

interface Props {
  campaign: Campaign
  guardrails: Guardrail[]
}

export function ModuleCampaigns({ campaign, guardrails }: Props) {
  return (
    <div className="space-y-5">
      {/* Campaign builder */}
      <div
        className="rounded-2xl p-5"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-4 h-4" style={{ color: 'var(--cc-eyebrow)' }} />
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em]" style={{ color: 'var(--cc-eyebrow)' }}>
            Campaign Builder
          </p>
        </div>

        <div className="space-y-4">
          <Field label="Goal" value={campaign.goal} />
          <Field label="Angle" value={campaign.angle} />

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide mb-2" style={{ color: 'var(--cc-ink-2)' }}>
              Channels
            </p>
            <div className="flex flex-wrap gap-2">
              {campaign.channels.map((ch) => (
                <span
                  key={ch}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'var(--cc-ghost-tint)', color: 'var(--cc-eyebrow)' }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <Field label="Tracking plan" value={campaign.trackingPlan} />

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide mb-2" style={{ color: 'var(--cc-ink-2)' }}>
              UTM string
            </p>
            <div className="flex items-center gap-2 p-2.5 rounded-xl" style={{ backgroundColor: 'var(--cc-canvas)' }}>
              <Tag className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--cc-ink-2)' }} />
              <code className="text-[11px] break-all" style={{ color: 'var(--cc-eyebrow)' }}>
                {campaign.utm}
              </code>
            </div>
          </div>
        </div>
      </div>

      {/* Safety gates */}
      <div
        className="rounded-2xl p-5"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
      >
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-4" style={{ color: 'var(--cc-eyebrow)' }}>
          Safety Gates
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          {guardrails.map((g) => (
            <div
              key={g.id}
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{
                backgroundColor: 'var(--cc-canvas)',
                outline: `1px solid ${g.allowed ? 'var(--cc-healthy)' : 'var(--cc-problem)'}`,
              }}
            >
              <span
                className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: g.allowed ? 'var(--cc-healthy-bg)' : 'var(--cc-problem-bg)',
                  color: g.allowed ? 'var(--cc-healthy)' : 'var(--cc-problem)',
                }}
              >
                {g.allowed ? 'Allowed' : 'Blocked'}
              </span>
              <p className="text-[11px] leading-snug" style={{ color: 'var(--cc-ink)' }}>
                {g.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: 'var(--cc-ink-2)' }}>
        {label}
      </p>
      <p className="text-sm leading-relaxed" style={{ color: 'var(--cc-ink)' }}>{value}</p>
    </div>
  )
}
