import Link from 'next/link'
import type { Metadata } from 'next/types'
import { db } from '@/db'
import { leads, prospects, prospectScorecards } from '@/db/schema'
import { eq, desc, and, inArray } from 'drizzle-orm'
import { FileText, ExternalLink, Clock } from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Operator Triage',
  description: 'Triage Scorecard submissions and install queue.',
  robots: { index: false, follow: false },
}

export default async function OpsTriagePage() {
  // Assessment submissions (leads with source='assessment')
  const assessmentLeads = await db
    .select()
    .from(leads)
    .where(eq(leads.source, 'assessment'))
    .orderBy(desc(leads.createdAt))
    .limit(50)

  const newAssessments = assessmentLeads.filter((l) => l.status === 'new').length

  // Scorecards in progress or completed
  const activeScorecards = await db
    .select({
      scorecard: prospectScorecards,
      prospect: prospects,
    })
    .from(prospectScorecards)
    .innerJoin(prospects, eq(prospectScorecards.prospectId, prospects.id))
    .where(inArray(prospectScorecards.status, ['in_progress', 'completed', 'delivered']))
    .orderBy(desc(prospectScorecards.updatedAt))
    .limit(50)

  const inProgressCount = activeScorecards.filter((s) => s.scorecard.status === 'in_progress').length
  const completedCount = activeScorecards.filter((s) => s.scorecard.status === 'completed').length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/ops" className="text-sm text-muted-foreground hover:text-foreground">
                ← Operator Desk
              </Link>
              <div className="h-4 w-px bg-border" />
              <h1 className="text-xl font-semibold">Triage Queue</h1>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
                Hub
              </Link>
              <Link href="/assessment" className="text-sm text-muted-foreground hover:text-foreground">
                Assessment form
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              New assessments
            </div>
            <div className="text-3xl font-bold tabular-nums">{newAssessments}</div>
            <div className="text-xs text-muted-foreground mt-1">Need scorecard</div>
          </div>
          <div className="border rounded-lg p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              In progress
            </div>
            <div className="text-3xl font-bold tabular-nums">{inProgressCount}</div>
            <div className="text-xs text-muted-foreground mt-1">Being filled</div>
          </div>
          <div className="border rounded-lg p-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              Completed
            </div>
            <div className="text-3xl font-bold tabular-nums">{completedCount}</div>
            <div className="text-xs text-muted-foreground mt-1">Ready to deliver</div>
          </div>
        </div>

        {/* Assessment submissions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Assessment Submissions</h2>
            <span className="text-xs text-muted-foreground">
              {assessmentLeads.length} total
            </span>
          </div>

          {assessmentLeads.length === 0 ? (
            <div className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground">
              No assessment submissions yet. Share{' '}
              <a href="/assessment" className="underline text-foreground">
                /assessment
              </a>
              .
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">Name</th>
                    <th className="px-4 py-2 text-left font-medium">Website</th>
                    <th className="px-4 py-2 text-left font-medium">Email</th>
                    <th className="px-4 py-2 text-left font-medium">Status</th>
                    <th className="px-4 py-2 text-left font-medium">Submitted</th>
                    <th className="px-4 py-2 text-left font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assessmentLeads.map((lead) => (
                    <tr key={lead.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="px-4 py-3 font-medium">{lead.name}</td>
                      <td className="px-4 py-3">
                        {lead.websiteUrl ? (
                          <a
                            href={lead.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs underline text-muted-foreground hover:text-foreground"
                          >
                            {lead.websiteUrl.replace(/^https?:\/\//, '').slice(0, 30)}
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">{lead.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            lead.status === 'new'
                              ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                              : lead.status === 'contacted'
                              ? 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-300'
                              : lead.status === 'won'
                              ? 'bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-300'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/dashboard/leads`}
                          className="text-xs text-muted-foreground hover:text-foreground underline"
                        >
                          View in CRM
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Scorecards in flight */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Scorecards in Flight</h2>
            <span className="text-xs text-muted-foreground">
              {activeScorecards.length} active
            </span>
          </div>

          {activeScorecards.length === 0 ? (
            <div className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground">
              No scorecards in progress. Go to{' '}
              <Link href="/dashboard/prospects" className="underline text-foreground">
                prospects
              </Link>{' '}
              to start filling scorecards for gold/silver.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeScorecards.map(({ scorecard, prospect }) => {
                const jobLeakTotal =
                  (scorecard.jlSpeedFirstImpression || 0) +
                  (scorecard.jlPhoneTapToCall || 0) +
                  (scorecard.jlBookingFormCapture || 0) +
                  (scorecard.jlAfterHoursMissed || 0) +
                  (scorecard.jlOfferCta || 0) +
                  (scorecard.jlOnSiteTrust || 0) +
                  (scorecard.jlFollowUpTracking || 0)

                const localTotal =
                  (scorecard.ldMapsGbp || 0) +
                  (scorecard.ldLocalPackKeywords || 0) +
                  (scorecard.ldNapConsistency || 0) +
                  (scorecard.ldServiceGeoPages || 0) +
                  (scorecard.ldReviewVolumeVsMarket || 0)

                const overall = scorecard.overallScore || jobLeakTotal + localTotal

                return (
                  <div key={scorecard.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">{prospect.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {prospect.niche} · {prospect.city}
                        </p>
                      </div>
                      <div
                        className={`text-xs px-2 py-1 rounded-md font-medium ${
                          scorecard.status === 'in_progress'
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300'
                            : scorecard.status === 'completed'
                            ? 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-300'
                            : 'bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-300'
                        }`}
                      >
                        {scorecard.status.replace('_', ' ')}
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <div className="text-2xl font-bold tabular-nums">{overall}</div>
                      <div className="text-xs text-muted-foreground">/ 100</div>
                      <div className="text-xs text-muted-foreground ml-auto">
                        JL {jobLeakTotal}/70 · LD {localTotal}/30
                        {scorecard.smOverallScore != null
                          ? ` · Social ${scorecard.smOverallScore}/20`
                          : ''}
                      </div>
                    </div>

                    {scorecard.recommendedSku && (
                      <div className="text-xs">
                        <span className="text-muted-foreground">SKU:</span>{' '}
                        <span className="font-medium">
                          {scorecard.recommendedSku} · {scorecard.skuPrice}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2 border-t text-xs">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        Updated {new Date(scorecard.updatedAt).toLocaleDateString()}
                      </span>
                      <div className="ml-auto flex items-center gap-2">
                        <Link
                          href={`/dashboard/prospects/${prospect.id}`}
                          className="text-muted-foreground hover:text-foreground underline"
                        >
                          Edit
                        </Link>
                        <a
                          href={`/scorecard/${prospect.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Share
                        </a>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
