import { eq } from 'drizzle-orm'
import { AUTOFLOW_FIXTURE_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderTeaserHtml } from '@/lib/scorecard/autoflow/teaser'
import { REPORT_CONTENT_SECURITY_POLICY } from '@/lib/scorecard/autoflow/report-security'
import { injectGoogleTagManager } from '@/lib/analytics/gtm'
import type { V3ReportPayload } from '@/lib/scorecard/autoflow/types'

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': REPORT_CONTENT_SECURITY_POLICY,
} as const

export async function GET(
  _request: Request,
  context: { params: Promise<{ prospectId: string }> },
) {
  const { prospectId } = await context.params

  if (prospectId === AUTOFLOW_FIXTURE_ID && isScorecardAutoflowFixture()) {
    return new Response(injectGoogleTagManager(renderTeaserHtml(fixtureV3Report(prospectId))), {
      status: 200,
      headers: NOINDEX,
    })
  }

  try {
    const { db } = await import('@/db')
    const { scorecardV3Reports } = await import('@/db/schema')
    const [row] = await db
      .select({ payload: scorecardV3Reports.payload, status: scorecardV3Reports.status })
      .from(scorecardV3Reports)
      .where(eq(scorecardV3Reports.id, prospectId))
      .limit(1)
    if (row?.payload && row.status === 'ready') {
      return new Response(injectGoogleTagManager(renderTeaserHtml(row.payload as V3ReportPayload)), {
        status: 200,
        headers: NOINDEX,
      })
    }
  } catch {
    console.error('[scorecard-teaser] lookup failed', {
      prospectId,
    })
  }

  return new Response(null, { status: 404 })
}
