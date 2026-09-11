import { cn } from '@/lib/utils'
import type { ProspectStatus, ScraperJobStatus, QualificationTier } from '@/types'

type AnyStatus = ProspectStatus | ScraperJobStatus | QualificationTier | string

/**
 * Status pill used everywhere a prospect/job/tier status is shown.
 * Plain span with Tailwind classes — no Base UI dependency, so it's safe
 * to render inside server components.
 */
const STATUS_STYLES: Record<string, string> = {
  // Job statuses
  pending: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  running: 'bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30',
  succeeded: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  failed: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',

  // Prospect statuses
  sourced: 'bg-slate-50 text-slate-700 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30',
  qualified: 'bg-indigo-50 text-indigo-800 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30',
  generated: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
  reviewed: 'bg-cyan-50 text-cyan-800 ring-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-500/30',
  sent: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  replied: 'bg-fuchsia-50 text-fuchsia-800 ring-fuchsia-200 dark:bg-fuchsia-500/10 dark:text-fuchsia-300 dark:ring-fuchsia-500/30',
  closed: 'bg-zinc-100 text-zinc-700 ring-zinc-200 dark:bg-zinc-500/10 dark:text-zinc-300 dark:ring-zinc-500/30',
  dead: 'bg-zinc-50 text-zinc-500 ring-zinc-200 line-through dark:bg-zinc-500/5 dark:text-zinc-500 dark:ring-zinc-500/20',

  // Inbound lead statuses ('new' shares amber with pending intentionally)
  new: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  contacted: 'bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30',
  won: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  lost: 'bg-zinc-50 text-zinc-500 ring-zinc-200 dark:bg-zinc-500/5 dark:text-zinc-500 dark:ring-zinc-500/20',

  // Scorecard run statuses
  queued: 'bg-slate-50 text-slate-700 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/30',
  collecting: 'bg-blue-50 text-blue-800 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30',
  drafted: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
  held: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  silver: 'bg-slate-100 text-slate-800 ring-slate-300 dark:bg-slate-500/20 dark:text-slate-200 dark:ring-slate-500/40',
  skip: 'bg-zinc-50 text-zinc-500 ring-zinc-200 dark:bg-zinc-500/5 dark:text-zinc-500 dark:ring-zinc-500/20',
}

const FALLBACK = 'bg-muted text-muted-foreground ring-border'

export function StatusBadge({
  status,
  className,
}: {
  status: AnyStatus
  className?: string
}) {
  const styles = STATUS_STYLES[status] ?? FALLBACK
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset capitalize',
        styles,
        className
      )}
    >
      {status}
    </span>
  )
}
