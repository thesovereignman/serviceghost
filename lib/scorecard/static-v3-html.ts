import { applyScorecardCanonical, scorecardSlugUrl, type ScorecardSlugEntry } from '@/lib/scorecard-slugs'
import { stripLegacyReportAnalytics } from '@/lib/scorecard/autoflow/report-security'
import { injectScorecardAnalytics, scorecardMetaFromPath } from '@/lib/scorecard/autoflow/report-analytics'
import { injectGoogleTagManager } from '@/lib/analytics/gtm'

/** Exact bytes served at the canonical URL and verified by the owner-delivery worker. */
export function renderStaticScorecardSlug(raw: string, path: string, entry: ScorecardSlugEntry): string {
  const html = applyScorecardCanonical(raw, scorecardSlugUrl(entry.slug))
  return injectGoogleTagManager(injectScorecardAnalytics(stripLegacyReportAnalytics(html), {
    scorecardId: entry.prospectId, ...scorecardMetaFromPath(path),
  }))
}
