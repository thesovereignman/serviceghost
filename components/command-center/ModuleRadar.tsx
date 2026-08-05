'use client'

import type { Signal, PainCluster } from '@/lib/command-center/schema'

interface Props {
  signals: Signal[]
  painClusters: PainCluster[]
}

function severityColor(s: Signal['severity']) {
  if (s === 'critical') return 'var(--cc-problem)'
  if (s === 'warning') return 'var(--cc-attention)'
  return 'var(--cc-eyebrow)'
}

function severityBg(s: Signal['severity']) {
  if (s === 'critical') return 'var(--cc-problem-bg)'
  if (s === 'warning') return 'var(--cc-attention-bg)'
  return 'var(--cc-ghost-tint)'
}

function categoryLabel(c: Signal['category']) {
  const map: Record<Signal['category'], string> = {
    performance: 'Performance',
    account_health: 'Health',
    opportunity: 'Opportunity',
    risk: 'Risk',
  }
  return map[c]
}

export function ModuleRadar({ signals, painClusters }: Props) {
  return (
    <div className="space-y-6">
      {/* Signals */}
      <section>
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--cc-eyebrow)' }}>
          Market Signals
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {signals.map((sig) => (
            <div
              key={sig.id}
              className="rounded-2xl p-4"
              style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
            >
              <div className="flex items-start gap-3 mb-3">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                  style={{ backgroundColor: severityColor(sig.severity) }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-2 mb-1.5">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: severityBg(sig.severity), color: severityColor(sig.severity) }}
                    >
                      {sig.severity}
                    </span>
                    <span
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: 'var(--cc-canvas)', color: 'var(--cc-ink-2)' }}
                    >
                      {categoryLabel(sig.category)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold leading-snug" style={{ color: 'var(--cc-ink)' }}>
                    {sig.headline}
                  </p>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed mb-3" style={{ color: 'var(--cc-ink-2)' }}>
                {sig.claim}
              </p>

              {/* Confidence bar — always shown */}
              <div className="mb-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--cc-ink-2)' }}>
                    Confidence
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: severityColor(sig.severity) }}>
                    {sig.confidence}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--cc-border)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${sig.confidence}%`, backgroundColor: severityColor(sig.severity) }}
                  />
                </div>
              </div>

              {/* Source — always shown */}
              <p className="text-[10px]" style={{ color: 'var(--cc-ink-2)' }}>
                <span className="font-semibold">Source: </span>{sig.source}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pain clusters */}
      <section>
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--cc-eyebrow)' }}>
          Pain Clusters
        </p>
        <div className="space-y-3">
          {painClusters.map((pc) => (
            <div
              key={pc.id}
              className="rounded-2xl p-5"
              style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <p className="text-sm font-bold" style={{ color: 'var(--cc-ink)' }}>{pc.title}</p>
                <span className="text-xs font-bold flex-shrink-0" style={{ color: 'var(--cc-eyebrow)' }}>
                  {pc.confidence}% match
                </span>
              </div>
              <p className="text-[11px] leading-relaxed mb-3" style={{ color: 'var(--cc-ink-2)' }}>
                {pc.body}
              </p>
              <div
                className="rounded-xl p-3 border-l-2"
                style={{ backgroundColor: 'var(--cc-ghost-tint)', borderColor: 'var(--cc-eyebrow)' }}
              >
                <p className="text-[11px] font-semibold italic" style={{ color: 'var(--cc-eyebrow)' }}>
                  Hook: {pc.hook}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
