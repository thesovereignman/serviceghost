'use client'

import { Fragment, useState, useTransition } from 'react'
import {
  holdScorecardAction,
  retryScorecardAction,
  sendScorecardTeaserAction,
  updateLeadStatus,
} from '@/app/(dashboard)/dashboard/leads/actions'
import { StatusBadge } from '@/components/ui/status-badge'
import { scorecardOverall, scorecardPhone, scoreTier, telHref } from '@/lib/scorecard/display'
import type { Lead, ScorecardRun } from '@/db/schema'

const STATUSES = ['new', 'contacted', 'won', 'lost'] as const

export type LeadWithScorecard = Lead & { scorecardRun: ScorecardRun | null }

export function LeadsTable({ initialLeads }: { initialLeads: LeadWithScorecard[] }) {
  const [leads, setLeads] = useState(initialLeads)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  function setStatus(id: string, status: (typeof STATUSES)[number]) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
    startTransition(async () => {
      const result = await updateLeadStatus({ id, status })
      if (!result.success) {
        setLeads(initialLeads)
      }
    })
  }

  function runAction(
    runId: string,
    action: 'send' | 'hold' | 'retry',
    leadId: string
  ) {
    startTransition(async () => {
      const fn =
        action === 'send'
          ? sendScorecardTeaserAction
          : action === 'hold'
            ? holdScorecardAction
            : retryScorecardAction
      const result = await fn({ runId })
      if (result.success) {
        setLeads((prev) =>
          prev.map((l) => {
            if (l.id !== leadId || !l.scorecardRun) return l
            const status =
              action === 'send'
                ? 'sent'
                : action === 'hold'
                  ? 'held'
                  : 'collecting'
            return {
              ...l,
              scorecardRun: { ...l.scorecardRun, status },
            }
          })
        )
      }
    })
  }

  if (leads.length === 0) {
    return (
      <div className="border rounded-lg p-10 text-center text-sm text-muted-foreground">
        No leads yet. They&apos;ll appear here when someone submits the{' '}
        <span className="font-medium text-foreground">/assessment</span> or{' '}
        <span className="font-medium text-foreground">/contact</span> form.
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3 font-medium">Received</th>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Contact</th>
            <th className="px-4 py-3 font-medium">Business</th>
            <th className="px-4 py-3 font-medium">Source</th>
            <th className="px-4 py-3 font-medium">Score</th>
            <th className="px-4 py-3 font-medium">Call</th>
            <th className="px-4 py-3 font-medium">Scorecard</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const run = lead.scorecardRun
            const expanded = expandedId === lead.id
            const overall = scorecardOverall(run)
            const tier = scoreTier(overall)
            const scrapedPhone = scorecardPhone(run)
            const callPhone = lead.phone ?? scrapedPhone

            return (
              <Fragment key={lead.id}>
                <tr key={lead.id} className="border-b align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {new Date(lead.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}{' '}
                    {new Date(lead.createdAt).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-4 py-3 font-medium">{lead.name}</td>
                  <td className="px-4 py-3">
                    <a href={`mailto:${lead.email}`} className="text-primary hover:underline">
                      {lead.email}
                    </a>
                    {lead.phone && <div className="text-muted-foreground">{lead.phone}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div>{lead.businessName ?? '—'}</div>
                    {lead.websiteUrl && (
                      <a
                        href={lead.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:underline break-all"
                      >
                        {lead.websiteUrl.replace(/^https?:\/\//, '')}
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge
                      status={
                        lead.source === 'assessment' || lead.source === 'scorecard'
                          ? 'silver'
                          : lead.source === 'redesign'
                            ? 'gold'
                            : 'silver'
                      }
                    />
                    <div className="text-xs text-muted-foreground mt-1">
                      {lead.source === 'assessment' || lead.source === 'scorecard'
                        ? 'Job Leak Assessment'
                        : lead.source}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {overall !== null ? (
                      <div>
                        <div className="text-2xl font-semibold tabular-nums leading-none">
                          {overall}
                          <span className="text-sm text-muted-foreground font-normal">/100</span>
                        </div>
                        {tier && (
                          <div className="text-xs mt-1 capitalize text-muted-foreground">
                            {tier === 'hot'
                              ? 'High leak — call first'
                              : tier === 'warm'
                                ? 'Warm lead'
                                : 'Lower priority'}
                          </div>
                        )}
                      </div>
                    ) : run ? (
                      <span className="text-xs text-muted-foreground">Running…</span>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {callPhone ? (
                      <a
                        href={telHref(callPhone)}
                        className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
                      >
                        Call {callPhone}
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">No phone yet</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {run ? (
                      <div className="space-y-1">
                        <StatusBadge status={run.status} />
                        <button
                          type="button"
                          className="text-xs text-primary hover:underline"
                          onClick={() => setExpandedId(expanded ? null : lead.id)}
                        >
                          {expanded ? 'Hide' : 'Preview'}
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={lead.status} />
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          setStatus(lead.id, e.target.value as (typeof STATUSES)[number])
                        }
                        className="border rounded-md bg-background px-2 py-1 text-xs"
                        aria-label={`Status for ${lead.name}`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
                {expanded && run && (
                  <tr key={`${lead.id}-detail`} className="border-b bg-muted/20">
                    <td colSpan={9} className="px-4 py-4">
                      <div className="grid gap-4 lg:grid-cols-2">
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                            Teaser preview
                          </h3>
                          {run.teaserHtml ? (
                            <div
                              className="border rounded-md bg-background p-3 text-sm max-h-64 overflow-auto"
                              dangerouslySetInnerHTML={{ __html: run.teaserHtml }}
                            />
                          ) : (
                            <p className="text-muted-foreground text-sm">Not drafted yet.</p>
                          )}
                          <div className="flex flex-wrap gap-2 mt-3">
                            {run.status !== 'sent' && run.teaserHtml && (
                              <button
                                type="button"
                                className="border rounded-md px-3 py-1 text-xs bg-primary text-primary-foreground"
                                onClick={() => runAction(run.id, 'send', lead.id)}
                              >
                                Send teaser
                              </button>
                            )}
                            {run.status !== 'held' && run.status !== 'sent' && (
                              <button
                                type="button"
                                className="border rounded-md px-3 py-1 text-xs"
                                onClick={() => runAction(run.id, 'hold', lead.id)}
                              >
                                Hold
                              </button>
                            )}
                            <button
                              type="button"
                              className="border rounded-md px-3 py-1 text-xs"
                              onClick={() => runAction(run.id, 'retry', lead.id)}
                            >
                              Retry
                            </button>
                          </div>
                          {(() => {
                            const flags = run.qualityFlags as { reasons?: string[] } | null
                            if (!flags?.reasons?.length) return null
                            return (
                              <p className="text-xs text-muted-foreground mt-2">
                                Flags: {flags.reasons.join('; ')}
                              </p>
                            )
                          })()}
                        </div>
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                              Internal pitch
                            </h3>
                            <pre className="text-xs bg-background border rounded-md p-3 max-h-40 overflow-auto whitespace-pre-wrap">
                              {run.pitchMd ?? '—'}
                            </pre>
                          </div>
                          <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                              Team playbook
                            </h3>
                            <pre className="text-xs bg-background border rounded-md p-3 max-h-40 overflow-auto whitespace-pre-wrap">
                              {run.playbookMd ?? '—'}
                            </pre>
                          </div>
                          {run.recommendedSku && (
                            <p className="text-xs">
                              <span className="text-muted-foreground">SKU:</span>{' '}
                              {run.recommendedSku}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
