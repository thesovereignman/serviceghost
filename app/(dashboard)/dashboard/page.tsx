import Link from 'next/link'
import { db } from '@/db'
import { prospects, scraperJobs, aiOutputs } from '@/db/schema'
import { and, eq, inArray, isNull, sql, desc } from 'drizzle-orm'
import { StatusBadge } from '@/components/ui/status-badge'
import { ArrowRight, Sparkles } from 'lucide-react'
import type { ProspectStatus } from '@/types'

export const dynamic = 'force-dynamic'

const PIPELINE_STATUSES: ProspectStatus[] = [
  'sourced',
  'qualified',
  'generated',
  'reviewed',
  'sent',
]

export default async function DashboardPage() {
  // One round-trip for the kanban counts
  const counts = await db
    .select({
      status: prospects.status,
      count: sql<number>`count(*)::int`,
    })
    .from(prospects)
    .groupBy(prospects.status)

  const countByStatus = new Map(counts.map((c) => [c.status, c.count]))

  // Pending-generation count: gold/silver prospects without AI output yet.
  // Surfaces a "ready to write copy" CTA when applicable.
  const pendingRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(prospects)
    .leftJoin(aiOutputs, eq(aiOutputs.prospectId, prospects.id))
    .where(
      and(
        inArray(prospects.qualificationTier, ['gold', 'silver']),
        eq(prospects.status, 'qualified'),
        isNull(aiOutputs.id)
      )
    )
  const pendingGeneration = pendingRows[0]?.count ?? 0

  // 5 most-recent jobs for the activity rail
  const recentJobs = await db
    .select()
    .from(scraperJobs)
    .orderBy(desc(scraperJobs.createdAt))
    .limit(5)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Local business lead generation pipeline
        </p>
      </div>

      {/* Pipeline kanban */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {PIPELINE_STATUSES.map((status) => {
          const count = countByStatus.get(status) ?? 0
          return (
            <Link
              key={status}
              href={`/dashboard/prospects?status=${status}`}
              className="group border rounded-lg p-4 hover:border-foreground/30 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <StatusBadge status={status} />
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-2xl font-semibold tabular-nums">{count}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {count === 1 ? 'prospect' : 'prospects'}
              </p>
            </Link>
          )
        })}
      </div>

      {/* Smart CTA: surfaces when there are gold/silver qualified prospects
          without AI copy yet. Hides itself otherwise. */}
      {pendingGeneration > 0 && (
        <Link
          href="/dashboard/prospects?status=qualified&tier=gold"
          className="flex items-center justify-between gap-3 rounded-lg border-2 border-amber-200 bg-amber-50 p-4 hover:border-amber-300 transition-colors dark:border-amber-500/30 dark:bg-amber-500/5"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <div>
              <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                {pendingGeneration} qualified {pendingGeneration === 1 ? 'prospect is' : 'prospects are'} ready for AI copy
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300/80">
                Open the gold tier and click Generate copy.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-amber-700" />
        </Link>
      )}

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/sourcing"
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground h-9 px-4 py-2 hover:bg-primary/90 transition-colors"
        >
          Start new scrape
        </Link>
        <Link
          href="/dashboard/prospects"
          className="inline-flex items-center justify-center rounded-md text-sm font-medium border bg-background h-9 px-4 py-2 hover:bg-accent transition-colors"
        >
          View all prospects
        </Link>
        <Link
          href="/dashboard/jobs"
          className="inline-flex items-center justify-center rounded-md text-sm font-medium border bg-background h-9 px-4 py-2 hover:bg-accent transition-colors"
        >
          Jobs
        </Link>
      </div>

      {/* Recent jobs rail */}
      {recentJobs.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold">Recent jobs</h2>
            <Link href="/dashboard/jobs" className="text-xs text-muted-foreground hover:text-foreground">
              View all →
            </Link>
          </div>
          <div className="rounded-md border divide-y">
            {recentJobs.map((job) => (
              <div key={job.id} className="px-3 py-2 flex items-center gap-3 text-sm">
                <StatusBadge status={job.status} />
                <span className="font-medium">{job.niche}</span>
                <span className="text-muted-foreground">/ {job.city}</span>
                {job.resultsCount != null && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {job.resultsCount} results
                  </span>
                )}
                <span className="ml-auto text-xs text-muted-foreground">
                  {new Date(job.createdAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
