import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NextResponse } from 'next/server'
import { REPORT_CONTENT_SECURITY_POLICY, scorecardV3ContentSecurityPolicy, stripLegacyReportAnalytics } from '@/lib/scorecard/autoflow/report-security'
import { injectScorecardAnalytics, scorecardMetaFromPath } from '@/lib/scorecard/autoflow/report-analytics'
import {
  applyScorecardCanonical,
  getScorecardSlug,
  scorecardHtmlPathForSlug,
  scorecardSlugUrl,
} from '@/lib/scorecard-slugs'

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': REPORT_CONTENT_SECURITY_POLICY,
} as const

/**
 * Human-readable scorecard URLs: /alyeska-builders-score, /hyph-mind-score, …
 * Only paths ending in -score or -full-report that are in the slug map are served.
 * Everything else 404s, so this route cannot shadow /book or /aptspeed-scorecard.
 * Old /scorecard/<uuid>/v3 URLs stay unchanged.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params
  const entry = getScorecardSlug(slug)
  if (!entry) {
    return new Response(null, { status: 404, headers: NOINDEX })
  }
  if (entry.rewritePath) {
    return NextResponse.rewrite(new URL(entry.rewritePath, request.url))
  }
  const htmlPath = scorecardHtmlPathForSlug(entry)
  if (!htmlPath) {
    return new Response(null, { status: 404, headers: NOINDEX })
  }

  const body = await readFile(join(process.cwd(), htmlPath), 'utf8')
  const html = applyScorecardCanonical(body, scorecardSlugUrl(entry.slug))
  return new Response(
    injectScorecardAnalytics(stripLegacyReportAnalytics(html), {
      scorecardId: entry.prospectId,
      ...scorecardMetaFromPath(htmlPath),
    }),
    {
      status: 200,
      headers: { ...NOINDEX, 'Content-Security-Policy': scorecardV3ContentSecurityPolicy() },
    },
  )
}
