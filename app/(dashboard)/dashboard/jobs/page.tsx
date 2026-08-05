import { db } from '@/db'
import { scraperJobs } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { JobsTable } from '@/components/jobs/JobsTable'

export const dynamic = 'force-dynamic'

export default async function JobsPage() {
  const jobs = await db
    .select()
    .from(scraperJobs)
    .orderBy(desc(scraperJobs.createdAt))
    .limit(50)

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Scraper Jobs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Active and completed Apify scraper runs. Auto-refreshes every 4s while a job is running.
        </p>
      </div>

      <JobsTable initialJobs={jobs} />
    </div>
  )
}
