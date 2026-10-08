import { eq } from 'drizzle-orm'
import { AUTOFLOW_FIXTURE_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderTeaserHtml } from '@/lib/scorecard/autoflow/teaser'
import type { V3ReportPayload } from '@/lib/scorecard/autoflow/types'

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

export async function GET(
  _request: Request,
  context: { params: Promise<{ prospectId: string }> },
) {
  const { prospectId } = await context.params

  if (prospectId === AUTOFLOW_FIXTURE_ID && isScorecardAutoflowFixture()) {
    return new Response(renderTeaserHtml(fixtureV3Report(prospectId)), {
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
      return new Response(renderTeaserHtml(row.payload as V3ReportPayload), {
        status: 200,
        headers: NOINDEX,
      })
    }
  } catch (err) {
    console.error('[scorecard-teaser] lookup failed', {
      prospectId,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }

  return new Response(null, { status: 404 })
}
