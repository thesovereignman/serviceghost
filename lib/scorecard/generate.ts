import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import type { ScorecardEvidence, ScorecardGeneration, ScorecardLeak, ScorecardScores } from './types'
import { buildOverallScores, scoreJobLeakHeuristic, scoreLocalDominanceHeuristic } from './score-heuristic'

const MODEL = 'claude-sonnet-4-6'
const MAX_TOKENS = 4000

const leakSchema = z.object({
  title: z.string().min(1),
  observation: z.string().min(1),
  job_cost: z.string().min(1),
  fix_class: z.enum(['Site', 'Ghost', 'Both']),
  evidence_ref: z.string().optional(),
})

const generationSchema = z.object({
  job_leak: z.object({
    click_to_call: z.number().min(1).max(5),
    above_fold_capture: z.number().min(1).max(5),
    after_hours_path: z.number().min(1).max(5),
    estimate_follow_up: z.number().min(1).max(5),
    speed_trust: z.number().min(1).max(5),
    service_geo_clarity: z.number().min(1).max(5),
    form_to_crm: z.number().min(1).max(5),
  }),
  local_dominance: z.object({
    maps_reviews_vs_leader: z.number().min(1).max(5),
    listing_completeness: z.number().min(1).max(5),
    hours_coverage: z.number().min(1).max(5),
    review_site_gap: z.number().min(1).max(5),
    geo_query_ownership: z.number().min(1).max(5),
  }),
  leaks: z.array(leakSchema).min(3).max(3),
  recommended_sku: z.enum([
    'Job Capture Launch $4,997',
    'Website Launch $1,997',
    'Ghost Agent $997 + $497/mo',
  ]),
  teaser_html: z.string().min(50),
  pitch_md: z.string().min(50),
  playbook_md: z.string().min(50),
})

const SYSTEM = `You produce Service Ghost Job Leak Scorecards for trade businesses (roofing, HVAC, plumbing, electrical).

Rules:
- Never use the word "audit" in prospect-facing teaser_html.
- No jargon in teaser_html: no JSON-LD, schema, canonical, LCP, CLS, meta, GBP, SERP, crawl.
- Every leak must cite a real observation from the evidence JSON — do not invent facts.
- Pick exactly 3 leaks ranked by job impact.
- Teaser is HTML for email: inline styles, max-width 600px, trades voice, CTA to book Launch Call.
- pitch_md is GM-style internal copy (no jargon) for the owner call.
- playbook_md is phased technical checklist for fulfillment team.

Reply with ONLY valid JSON matching the schema. No markdown fences.`

function stripFences(s: string): string {
  return s
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

function mapScores(raw: z.infer<typeof generationSchema>): ScorecardScores {
  const jobLeak = {
    clickToCall: raw.job_leak.click_to_call,
    aboveFoldCapture: raw.job_leak.above_fold_capture,
    afterHoursPath: raw.job_leak.after_hours_path,
    estimateFollowUp: raw.job_leak.estimate_follow_up,
    speedTrust: raw.job_leak.speed_trust,
    serviceGeoClarity: raw.job_leak.service_geo_clarity,
    formToCrm: raw.job_leak.form_to_crm,
  }
  const localDominance = {
    mapsReviewsVsLeader: raw.local_dominance.maps_reviews_vs_leader,
    listingCompleteness: raw.local_dominance.listing_completeness,
    hoursCoverage: raw.local_dominance.hours_coverage,
    reviewSiteGap: raw.local_dominance.review_site_gap,
    geoQueryOwnership: raw.local_dominance.geo_query_ownership,
  }
  return buildOverallScores(jobLeak, localDominance)
}

function mapLeaks(raw: z.infer<typeof generationSchema>['leaks']): ScorecardLeak[] {
  return raw.map((l) => ({
    title: l.title,
    observation: l.observation,
    jobCost: l.job_cost,
    fixClass: l.fix_class,
    evidenceRef: l.evidence_ref,
  }))
}

export async function generateScorecardArtifacts(
  evidence: ScorecardEvidence,
  ownerName: string,
  ownerEmail: string,
  attempt = 0
): Promise<ScorecardGeneration> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return fallbackGeneration(evidence, ownerName)
  }

  const heuristicJob = scoreJobLeakHeuristic(evidence.html, evidence.pagespeed)
  const heuristicLocal = scoreLocalDominanceHeuristic(evidence.dataforseo, evidence.html)
  const heuristicOverall = buildOverallScores(heuristicJob, heuristicLocal)

  const launchUrl =
    process.env.NEXT_PUBLIC_LAUNCH_CALL_URL ?? 'https://cal.com/coolestcompanyever/service-ghost'

  const userPrompt = `Owner: ${ownerName} <${ownerEmail}>
Website: ${evidence.websiteUrl}
Launch call URL for CTA: ${launchUrl}

Heuristic pre-scores (refine with evidence, do not ignore contradictions):
Overall: ${heuristicOverall.overall}/100

Evidence JSON:
${JSON.stringify(evidence, null, 2)}

${attempt > 0 ? 'IMPORTANT: Previous reply failed validation. Reply with ONLY the JSON object.' : ''}`

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: SYSTEM,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const textBlock = response.content.find((b) => b.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    if (attempt === 0) return generateScorecardArtifacts(evidence, ownerName, ownerEmail, 1)
    return fallbackGeneration(evidence, ownerName)
  }

  const raw = stripFences(textBlock.text)
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    if (attempt === 0) return generateScorecardArtifacts(evidence, ownerName, ownerEmail, 1)
    return fallbackGeneration(evidence, ownerName)
  }

  const validated = generationSchema.safeParse(parsed)
  if (!validated.success) {
    if (attempt === 0) return generateScorecardArtifacts(evidence, ownerName, ownerEmail, 1)
    return fallbackGeneration(evidence, ownerName)
  }

  const data = validated.data
  return {
    scores: mapScores(data),
    leaks: mapLeaks(data.leaks),
    recommendedSku: data.recommended_sku,
    teaserHtml: data.teaser_html,
    pitchMd: data.pitch_md,
    playbookMd: data.playbook_md,
  }
}

function fallbackGeneration(evidence: ScorecardEvidence, ownerName: string): ScorecardGeneration {
  const jobLeak = scoreJobLeakHeuristic(evidence.html, evidence.pagespeed)
  const localDominance = scoreLocalDominanceHeuristic(evidence.dataforseo, evidence.html)
  const scores = buildOverallScores(jobLeak, localDominance)

  const leaks: ScorecardLeak[] = []

  if (evidence.html.telLinkCount === 0) {
    leaks.push({
      title: 'Hard to call from mobile',
      observation: 'No click-to-call phone link found on the homepage.',
      jobCost: 'Emergency and mobile callers bounce to a competitor who answers faster.',
      fixClass: 'Site',
    })
  }
  if (!evidence.html.metaDescription || evidence.html.h1Count === 0) {
    leaks.push({
      title: 'Google cannot explain your business',
      observation: `Missing or thin page descriptions (H1 count: ${evidence.html.h1Count}).`,
      jobCost: 'You lose map and search clicks to shops with clearer listings.',
      fixClass: 'Site',
    })
  }
  if (!evidence.html.hasAfterHoursKeywords && !evidence.html.hasBookScheduleKeywords) {
    leaks.push({
      title: 'No clear path after the first click',
      observation: 'Homepage does not state after-hours or booking/estimate next steps.',
      jobCost: 'Calls after 5pm and weekend leads go unanswered.',
      fixClass: 'Ghost',
    })
  }

  while (leaks.length < 3) {
    const idx = leaks.length
    if (idx === 1 && evidence.html.formCount === 0) {
      leaks.push({
        title: 'No lead capture on site',
        observation: 'No contact form detected on the homepage.',
        jobCost: 'Visitors who are not ready to call have no way to leave a job request.',
        fixClass: 'Site',
      })
    } else if (idx === 2 && evidence.pagespeed.mobile !== null && evidence.pagespeed.mobile < 60) {
      leaks.push({
        title: 'Slow mobile experience',
        observation: `Mobile performance score is ${evidence.pagespeed.mobile}/100.`,
        jobCost: 'Slow pages lose impatient callers before they see your phone number.',
        fixClass: 'Site',
      })
    } else {
      leaks.push({
        title: 'Local visibility gap',
        observation: evidence.dataforseo.reviewCount
          ? `${evidence.dataforseo.reviewCount} Google reviews on listing vs leaders in your area.`
          : 'Limited ranked local keywords detected for this domain.',
        jobCost: 'Neighbors who show up first on Maps get the jobs you should have won.',
        fixClass: 'Both',
      })
    }
  }

  const launchUrl =
    process.env.NEXT_PUBLIC_LAUNCH_CALL_URL ?? 'https://cal.com/coolestcompanyever/service-ghost'

  const teaserHtml = `<div style="font-family:sans-serif;font-size:15px;line-height:1.5;color:#111;max-width:600px">
<p>Hi ${ownerName.split(' ')[0] || 'there'},</p>
<p>We read your site and listings for missed jobs — not a generic SEO report.</p>
<p><strong>Job Leak Score: ${scores.overall}/100</strong> — there is room to capture more booked work.</p>
<ol>
${leaks
  .slice(0, 3)
  .map(
    (l) =>
      `<li><strong>${l.title}</strong> — ${l.observation}. ${l.jobCost}</li>`
  )
  .join('')}
</ol>
<p>Recommended path: ${scores.overall < 55 ? 'Website Launch' : 'Ghost Agent or Job Capture'}.</p>
<p><a href="${launchUrl}" style="display:inline-block;background:#8b1e1e;color:#fff;padding:12px 20px;text-decoration:none;border-radius:4px">Book a Launch Call</a></p>
<p>— Service Ghost</p>
</div>`

  return {
    scores,
    leaks: leaks.slice(0, 3),
    recommendedSku:
      scores.overall < 55
        ? 'Website Launch $1,997'
        : evidence.html.telLinkCount === 0
          ? 'Ghost Agent $997 + $497/mo'
          : 'Job Capture Launch $4,997',
    teaserHtml,
    pitchMd: `# Internal pitch for ${ownerName}\n\nScore ${scores.overall}/100. Review leaks and book Launch Call before sharing GM pitch.`,
    playbookMd: `# Fulfillment playbook\n\nPhase 0: fix phone path, titles, listing links.\nPhase 1: hours + review flow.\nPhase 2: service-area pages.`,
  }
}
