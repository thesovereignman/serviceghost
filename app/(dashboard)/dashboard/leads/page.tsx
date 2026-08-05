import { db } from '@/db'
import { leads } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { LeadsTable } from '@/components/leads/LeadsTable'

export const dynamic = 'force-dynamic'

export default async function LeadsPage() {
  const allLeads = await db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt))
    .limit(200)

  const newCount = allLeads.filter((l) => l.status === 'new').length

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Inbound Leads</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Submissions from the marketing site ($199 redesign + demo requests).
          {newCount > 0 && (
            <span className="font-medium text-foreground"> {newCount} new waiting.</span>
          )}
        </p>
      </div>

      <LeadsTable initialLeads={allLeads} />
    </div>
  )
}
