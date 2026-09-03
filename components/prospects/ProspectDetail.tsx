'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ExternalLink, Loader2 } from 'lucide-react'
import { StatusBadge } from '@/components/ui/status-badge'
import { EditableField } from './EditableField'
import { ScorecardTeaser } from './ScorecardTeaser'
import { updateProspectStatus } from '@/app/(dashboard)/dashboard/prospects/[id]/actions'
import { scoreProspectPresence } from '@/lib/presence/prospect'
import type { Prospect, AiOutput, ProspectScorecard } from '@/db/schema'
import type { ProspectStatus } from '@/types'

const NEXT_STATUS: Partial<Record<ProspectStatus, { next: ProspectStatus; label: string }>> = {
  qualified: { next: 'reviewed', label: 'Mark reviewed' },
  generated: { next: 'reviewed', label: 'Mark reviewed' },
  reviewed: { next: 'sent', label: 'Mark sent' },
  sent: { next: 'replied', label: 'Mark replied' },
}

/**
 * Tracks which user_edits jsonb field was edited.
 * userEdits column is jsonb so type is unknown — narrow defensively.
 */
function fieldEdited(userEdits: unknown, field: string): boolean {
  if (!userEdits || typeof userEdits !== 'object') return false
  return field in userEdits
}

export function ProspectDetail({
  prospect,
  output,
  scorecard,
}: {
  prospect: Prospect
  output: AiOutput | null
  scorecard: ProspectScorecard | null
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const transition = NEXT_STATUS[prospect.status as ProspectStatus]
  const presence = scoreProspectPresence(prospect)

  function advanceStatus() {
    if (!transition) return
    startTransition(async () => {
      await updateProspectStatus({ prospectId: prospect.id, status: transition.next })
      router.refresh()
    })
  }

  function markDead() {
    startTransition(async () => {
      await updateProspectStatus({ prospectId: prospect.id, status: 'dead' })
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Link
        href="/dashboard/prospects"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3 w-3" />
        All prospects
      </Link>

      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{prospect.name}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <StatusBadge status={prospect.status} />
            {prospect.qualificationTier && (
              <StatusBadge status={prospect.qualificationTier} />
            )}
            <span className="text-xs text-muted-foreground">
              {prospect.niche} / {prospect.city}
            </span>
            {prospect.qualificationScore != null && (
              <span className="text-xs text-muted-foreground">
                Opportunity:{' '}
                <span className="tabular-nums font-medium text-foreground">
                  {prospect.qualificationScore}
                </span>
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              Package: <span className="font-medium text-foreground">{presence.packageLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {transition && (
            <button
              type="button"
              onClick={advanceStatus}
              disabled={isPending}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground h-9 px-3 hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isPending && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
              {transition.label}
            </button>
          )}
          {prospect.status !== 'dead' && (
            <button
              type="button"
              onClick={markDead}
              disabled={isPending}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium border h-9 px-3 hover:bg-accent transition-colors disabled:opacity-50"
            >
              Mark dead
            </button>
          )}
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        {/* Left: business info */}
        <aside className="space-y-4 md:sticky md:top-4 md:self-start text-sm">
          <Section title="Contact">
            <DefRow label="Address" value={prospect.address} />
            <DefRow label="Phone" value={prospect.phone} />
            <DefRow label="Email" value={prospect.email} />
            {prospect.websiteUrl && (
              <DefRow
                label="Website"
                value={
                  <a
                    href={prospect.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    {prospect.websiteUrl.replace(/^https?:\/\//, '').slice(0, 30)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                }
              />
            )}
          </Section>

          <Section title="Signals">
            <DefRow
              label="Rating"
              value={prospect.rating ? `${prospect.rating} (${prospect.reviewCount ?? 0} reviews)` : null}
            />
            <DefRow
              label="PageSpeed"
              value={
                prospect.pagespeedMobile != null
                  ? `${prospect.pagespeedMobile}m / ${prospect.pagespeedDesktop ?? '—'}d`
                  : null
              }
            />
            <DefRow
              label="SSL"
              value={
                prospect.sslValid == null
                  ? null
                  : prospect.sslValid
                    ? 'Valid'
                    : 'Invalid'
              }
            />
            <DefRow label="Years on Maps" value={prospect.yearsOnMap} />
          </Section>

          <Section title="Sales angle">
            <DefRow label="Package" value={presence.packageLabel} />
            <DefRow label="Main leak" value={presence.primaryRevenueLeak} />
            {presence.signals.slice(0, 4).map((signal) => (
              <p key={signal} className="text-xs text-muted-foreground">
                {signal}
              </p>
            ))}
          </Section>

          {(prospect.standoutReviewQuote || prospect.uniqueAngle) && (
            <Section title="Hooks">
              {prospect.standoutReviewQuote && (
                <p className="text-xs italic text-muted-foreground">
                  &ldquo;{prospect.standoutReviewQuote}&rdquo;
                </p>
              )}
              {prospect.uniqueAngle && (
                <p className="text-xs text-muted-foreground">{prospect.uniqueAngle}</p>
              )}
            </Section>
          )}
        </aside>

        {/* Right: Scorecard + AI outputs */}
        <div className="space-y-5">
          {/* Scorecard teaser (gold/silver only) */}
          {(prospect.qualificationTier === 'gold' || prospect.qualificationTier === 'silver') && (
            <ScorecardTeaser
              prospectId={prospect.id}
              prospectName={prospect.name}
              scorecard={scorecard}
            />
          )}

          {!output && (
            <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              No AI copy generated yet. Go back to{' '}
              <Link href="/dashboard/prospects" className="text-foreground underline">
                /dashboard/prospects
              </Link>
              , select this prospect, and click <strong>Generate copy</strong>.
            </div>
          )}

          <EditableField
            prospectId={prospect.id}
            field="coldSubject"
            label="Cold subject"
            initialValue={output?.coldSubject ?? null}
            maxWords={8}
            singleLine
            edited={fieldEdited(output?.userEdits, 'coldSubject')}
          />

          <EditableField
            prospectId={prospect.id}
            field="coldMessage"
            label="Cold message"
            initialValue={output?.coldMessage ?? null}
            maxWords={70}
            edited={fieldEdited(output?.userEdits, 'coldMessage')}
          />

          <EditableField
            prospectId={prospect.id}
            field="followUp1"
            label="Follow-up 1 (gap-focused)"
            initialValue={output?.followUp1 ?? null}
            maxWords={50}
            edited={fieldEdited(output?.userEdits, 'followUp1')}
          />

          <EditableField
            prospectId={prospect.id}
            field="followUp2"
            label="Follow-up 2 (competitor-focused)"
            initialValue={output?.followUp2 ?? null}
            maxWords={50}
            edited={fieldEdited(output?.userEdits, 'followUp2')}
          />

          <EditableField
            prospectId={prospect.id}
            field="diagnosis"
            label="Diagnosis"
            initialValue={output?.diagnosis ?? null}
            maxWords={50}
            edited={fieldEdited(output?.userEdits, 'diagnosis')}
          />

          <EditableField
            prospectId={prospect.id}
            field="siteBrief"
            label="Site brief"
            initialValue={output?.siteBrief ?? null}
            maxWords={100}
            edited={fieldEdited(output?.userEdits, 'siteBrief')}
          />

          {output?.model && (
            <p className="text-[10px] text-muted-foreground">
              Generated by {output.model} · {new Date(output.createdAt).toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5 rounded-md border p-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-1">{children}</div>
    </div>
  )
}

function DefRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  if (value == null || value === '') return null
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  )
}
