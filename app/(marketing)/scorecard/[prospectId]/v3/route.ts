import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { eq } from 'drizzle-orm'
import { EVENT } from '@/lib/analytics/events'
import { injectPosthogSnippet, scorecardSnippetOptions } from '@/lib/analytics/html-snippet'
import { isClosingFlowEnabled } from '@/lib/closing/enabled'
import { renderClosingFlowHtml } from '@/lib/closing/html'
import { isFullReportUnlocked } from '@/lib/closing/paid'
import { firstNameFromFullName, loadLeadQualification, qualifyAnswersFromRecord } from '@/lib/closing/qualify'
import { AUTOFLOW_FIXTURE_ID, PROCEED_ACCESS_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '@/lib/scorecard/autoflow/html'
import type { V3ReportPayload } from '@/lib/scorecard/autoflow/types'

const HTML_PATH = join(process.cwd(), 'content/scorecard-v3/proceed-access.html')

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
} as const

export async function GET(
  request: Request,
  context: { params: Promise<{ prospectId: string }> },
) {
  const { prospectId } = await context.params

  if (prospectId === PROCEED_ACCESS_ID) {
    const body = await readFile(HTML_PATH)
    return new Response(body, { status: 200, headers: NOINDEX })
  }

  if (!isClosingFlowEnabled()) {
    return serveCanonical(prospectId)
  }

  const unlocked = await isFullReportUnlocked(
    prospectId,
    new URL(request.url).searchParams.get('unlocked')
  )

  if (prospectId === AUTOFLOW_FIXTURE_ID && isScorecardAutoflowFixture()) {
    const html = renderClosingFlowHtml(fixtureV3Report(prospectId), {
      unlocked,
      stripeReportLink: process.env.NEXT_PUBLIC_STRIPE_REPORT_LINK,
      stripeCallLink: process.env.NEXT_PUBLIC_STRIPE_CALL_LINK,
    })
    return new Response(html, { status: 200, headers: NOINDEX })
  }

  try {
    const { db } = await import('@/db')
    const { scorecardV3Reports, leads } = await import('@/db/schema')
    const [row] = await db
      .select({
        payload: scorecardV3Reports.payload,
        status: scorecardV3Reports.status,
        leadId: scorecardV3Reports.leadId,
      })
      .from(scorecardV3Reports)
      .where(eq(scorecardV3Reports.id, prospectId))
      .limit(1)
    if (row?.payload && row.status === 'ready') {
      const payload = row.payload as V3ReportPayload
      const qualification = await loadLeadQualification(row.leadId)
      let lead: { name: string; email: string; phone: string | null } | undefined
      try {
        const found = await db
          .select({ name: leads.name, email: leads.email, phone: leads.phone })
          .from(leads)
          .where(eq(leads.id, row.leadId))
          .limit(1)
        lead = found[0]
      } catch {
        lead = undefined
      }
      const html = renderClosingFlowHtml(payload, {
        unlocked,
        answers: qualification ? qualifyAnswersFromRecord(qualification) : null,
        lead: lead
          ? {
              firstName: firstNameFromFullName(lead.name),
              email: lead.email,
              phone: lead.phone,
            }
          : undefined,
        stripeReportLink: process.env.NEXT_PUBLIC_STRIPE_REPORT_LINK,
        stripeCallLink: process.env.NEXT_PUBLIC_STRIPE_CALL_LINK,
      })
      return new Response(html, { status: 200, headers: NOINDEX })
    }
  } catch (err) {
    console.error('[scorecard-v3] closing lookup failed', {
      prospectId,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }

  return new Response(null, { status: 404 })
}

async function serveCanonical(prospectId: string): Promise<Response> {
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
      const html = injectPosthogSnippet(
        row.html,
        scorecardSnippetOptions({
          leadId: prospectId,
          event: EVENT.report_viewed,
          properties: { lead_id: prospectId, paid: false },
        })
      )
      return new Response(html, { status: 200, headers: NOINDEX })
    }
  } catch (err) {
    console.error('[scorecard-v3] lookup failed', {
      prospectId,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }

  return new Response(null, { status: 404 })
}
