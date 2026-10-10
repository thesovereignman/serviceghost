import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { eq } from 'drizzle-orm'
import { AUTOFLOW_FIXTURE_ID, POWER_ACCESS_CONTROL_ID, PROCEED_ACCESS_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '@/lib/scorecard/autoflow/html'

const HTML_PATH = join(process.cwd(), 'content/scorecard-v3/proceed-access.html')
const POWER_ACCESS_HTML_PATH = join(process.cwd(), 'content/scorecard-v3/power-access-control.html')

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

  if (prospectId === PROCEED_ACCESS_ID) {
    const body = await readFile(HTML_PATH)
    return new Response(body, { status: 200, headers: NOINDEX })
  }

  if (prospectId === POWER_ACCESS_CONTROL_ID) {
    const body = await readFile(POWER_ACCESS_HTML_PATH)
    return new Response(body, { status: 200, headers: NOINDEX })
  }

  if (prospectId === AUTOFLOW_FIXTURE_ID && isScorecardAutoflowFixture()) {
    const html = renderV3Html(fixtureV3Report(prospectId))
    return new Response(html, { status: 200, headers: NOINDEX })
  }

  try {
    const { db } = await import('@/db')
    const { scorecardV3Reports } = await import('@/db/schema')
    const [row] = await db
      .select({ html: scorecardV3Reports.html, status: scorecardV3Reports.status })
      .from(scorecardV3Reports)
      .where(eq(scorecardV3Reports.id, prospectId))
      .limit(1)
    if (row?.html && row.status === 'ready') {
      return new Response(row.html, { status: 200, headers: NOINDEX })
    }
  } catch (err) {
    console.error('[scorecard-v3] lookup failed', {
      prospectId,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }

  return new Response(null, { status: 404 })
}
