import { db } from '@/db'
import { leads, scorecardRuns } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { LeadsTable } from '@/components/leads/LeadsTable'

export const dynamic = 'force-dynamic'

export default async function LeadsPage() {
  const allLeads = await db
    .select()
    .from(leads)
    .orderBy(desc(leads.createdAt))
    .limit(200)

  const runs = await db
    .select()
    .from(scorecardRuns)
    .orderBy(desc(scorecardRuns.createdAt))

  const runByLead = new Map<string, typeof runs[number]>()
  for (const run of runs) {
    if (!runByLead.has(run.leadId)) {
      runByLead.set(run.leadId, run)
    }
  }

  const leadsWithScorecard = allLeads.map((lead) => ({
    ...lead,
    scorecardRun: runByLead.get(lead.id) ?? null,
  }))

  const newCount = allLeads.filter((l) => l.status === 'new').length
  const heldCount = runs.filter((r) => r.status === 'held').length

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Inbound Leads</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Assessment form submissions auto-run the Job Leak Scorecard. Use the score to prioritize
          outbound calls — hot scores (under 55) usually mean bigger leaks.
          {newCount > 0 && (
            <span className="font-medium text-foreground"> {newCount} new waiting.</span>
          )}
          {heldCount > 0 && (
            <span className="font-medium text-foreground"> {heldCount} scorecards held.</span>
          )}
        </p>
      </div>

      <LeadsTable initialLeads={leadsWithScorecard} />
    </div>
  )
}
