'use client'

import { useState } from 'react'
import { Check, X, Archive } from 'lucide-react'
import type { Draft, DraftStatus } from '@/lib/command-center/schema'
import { transition, canTransition, queueCounts } from '@/lib/command-center/approval-state-machine'

interface Props {
  drafts: Draft[]
  onDraftsChange: (drafts: Draft[]) => void
}

const TAG_LABELS: Record<Draft['typeTag'], string> = {
  'cold-email': 'Cold email',
  'follow-up': 'Follow-up',
  sms: 'SMS',
  proposal: 'Proposal',
}

function statusColor(s: DraftStatus) {
  if (s === 'approved') return 'var(--cc-healthy)'
  if (s === 'rejected') return 'var(--cc-problem)'
  if (s === 'archived') return 'var(--cc-ink-2)'
  return 'var(--cc-attention)'
}

function statusBg(s: DraftStatus) {
  if (s === 'approved') return 'var(--cc-healthy-bg)'
  if (s === 'rejected') return 'var(--cc-problem-bg)'
  if (s === 'archived') return 'var(--cc-canvas)'
  return 'var(--cc-attention-bg)'
}

function priorityColor(p: Draft['priority']) {
  if (p === 'P0') return 'var(--cc-problem)'
  if (p === 'P1') return 'var(--cc-attention)'
  return 'var(--cc-ink-2)'
}

export function ModuleApprovals({ drafts, onDraftsChange }: Props) {
  const [flash, setFlash] = useState<Record<string, DraftStatus | null>>({})
  const counts = queueCounts(drafts)

  function applyTransition(id: string, to: DraftStatus) {
    const draft = drafts.find((d) => d.id === id)
    if (!draft || !canTransition(draft.status, to)) return

    setFlash((f) => ({ ...f, [id]: to }))
    setTimeout(() => {
      setFlash((f) => ({ ...f, [id]: null }))
      onDraftsChange(drafts.map((d) => (d.id === id ? transition(d, to) : d)))
    }, 350)
  }

  return (
    <div className="space-y-5">
      {/* Queue counters */}
      <div className="grid grid-cols-4 gap-3">
        {(
          [
            { label: 'Pending', key: 'draft' as DraftStatus },
            { label: 'Approved', key: 'approved' as DraftStatus },
            { label: 'Rejected', key: 'rejected' as DraftStatus },
            { label: 'Archived', key: 'archived' as DraftStatus },
          ] as const
        ).map(({ label, key }) => (
          <div
            key={key}
            className="rounded-2xl p-4 text-center"
            style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
          >
            <p className="text-2xl font-extrabold" style={{ color: statusColor(key) }}>
              {counts[key]}
            </p>
            <p className="text-[11px] font-semibold mt-1" style={{ color: 'var(--cc-ink-2)' }}>
              {label}
            </p>
          </div>
        ))}
      </div>

      {/* Draft cards */}
      <div className="space-y-3">
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em]" style={{ color: 'var(--cc-eyebrow)' }}>
          Draft Queue
        </p>
        {drafts.map((draft) => {
          const terminal = draft.status !== 'draft'
          const flashTo = flash[draft.id]
          const displayStatus = flashTo ?? draft.status

          return (
            <div
              key={draft.id}
              className="rounded-2xl p-4 transition-all duration-200"
              style={{
                backgroundColor: flashTo
                  ? statusBg(flashTo)
                  : terminal
                  ? 'var(--cc-canvas)'
                  : 'var(--cc-surface)',
                outline: `1px solid ${flashTo ? statusColor(flashTo) : 'var(--cc-border)'}`,
                opacity: terminal ? 0.72 : 1,
              }}
            >
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <p className="text-sm font-semibold" style={{ color: 'var(--cc-ink)' }}>
                  {draft.prospectName}
                </p>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: 'var(--cc-canvas)', color: 'var(--cc-ink-2)' }}
                >
                  {draft.businessType}
                </span>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--cc-ghost-tint)', color: 'var(--cc-eyebrow)' }}
                >
                  {TAG_LABELS[draft.typeTag]}
                </span>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    color: priorityColor(draft.priority),
                    backgroundColor: draft.priority === 'P0' ? 'var(--cc-problem-bg)' : draft.priority === 'P1' ? 'var(--cc-attention-bg)' : 'var(--cc-canvas)',
                  }}
                >
                  {draft.priority}
                </span>
                <span
                  className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: statusBg(displayStatus), color: statusColor(displayStatus) }}
                >
                  {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                </span>
              </div>

              {draft.subject && (
                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--cc-ink-2)' }}>
                  {draft.subject}
                </p>
              )}

              <p
                className="text-[11px] leading-relaxed mb-3 whitespace-pre-line line-clamp-4"
                style={{ color: terminal ? 'var(--cc-ink-2)' : 'var(--cc-ink)' }}
              >
                {draft.body}
              </p>

              {/* Action buttons — always horizontal, only when pending */}
              {!terminal && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => applyTransition(draft.id, 'approved')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105"
                    style={{ backgroundColor: 'var(--cc-healthy-bg)', color: 'var(--cc-healthy)' }}
                  >
                    <Check className="w-3 h-3" /> Approve
                  </button>
                  <button
                    onClick={() => applyTransition(draft.id, 'rejected')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105"
                    style={{ backgroundColor: 'var(--cc-problem-bg)', color: 'var(--cc-problem)' }}
                  >
                    <X className="w-3 h-3" /> Reject
                  </button>
                  <button
                    onClick={() => applyTransition(draft.id, 'archived')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105 ml-auto"
                    style={{ backgroundColor: 'var(--cc-canvas)', color: 'var(--cc-ink-2)' }}
                  >
                    <Archive className="w-3 h-3" /> Archive
                  </button>
                </div>
              )}

              {terminal && (
                <p className="text-[10px] font-semibold" style={{ color: 'var(--cc-ink-2)' }}>
                  Terminal — no further actions
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
