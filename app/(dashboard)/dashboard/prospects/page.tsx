import { db } from '@/db'
import { prospects, scraperJobs } from '@/db/schema'
import { and, desc, eq, type SQL } from 'drizzle-orm'
import { ProspectsTable } from '@/components/prospects/ProspectsTable'
import { ProspectFilters } from '@/components/prospects/ProspectFilters'
import type { ProspectStatus, QualificationTier } from '@/types'

export const dynamic = 'force-dynamic'

// generateBulkAction runs concurrency-limited Anthropic calls. 50
// prospects × 3 concurrent could touch 60s under load — give it room.
export const maxDuration = 60

const PROSPECT_STATUSES = new Set<ProspectStatus>([
  'sourced',
  'qualified',
  'generated',
  'reviewed',
  'sent',
  'replied',
  'closed',
  'dead',
])
const TIERS = new Set<QualificationTier>(['gold', 'silver', 'skip'])

export default async function ProspectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; tier?: string; jobId?: string }>
}) {
  const params = await searchParams
  const filters: SQL[] = []

  const statusParam = params.status
  if (statusParam && PROSPECT_STATUSES.has(statusParam as ProspectStatus)) {
    filters.push(eq(prospects.status, statusParam))
  }

  const tierParam = params.tier
  if (tierParam && TIERS.has(tierParam as QualificationTier)) {
    filters.push(eq(prospects.qualificationTier, tierParam))
  }

  const jobIdParam = params.jobId
  if (jobIdParam) {
    filters.push(eq(prospects.scraperJobId, jobIdParam))
  }

  const rows = await db
    .select()
    .from(prospects)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(prospects.qualificationScore), desc(prospects.createdAt))
    .limit(500)

  // Job context for the filter dropdown
  const jobs = await db
    .select({ id: scraperJobs.id, niche: scraperJobs.niche, city: scraperJobs.city })
    .from(scraperJobs)
    .orderBy(desc(scraperJobs.createdAt))
    .limit(50)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Prospects</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {rows.length} {rows.length === 1 ? 'prospect' : 'prospects'} matching the current filters.
          Sorted by qualification score, highest first.
        </p>
      </div>

      <ProspectFilters
        currentStatus={statusParam}
        currentTier={tierParam}
        currentJobId={jobIdParam}
        jobs={jobs}
      />

      <ProspectsTable initialRows={rows} />
    </div>
  )
}
