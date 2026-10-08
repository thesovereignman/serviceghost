/**
 * Plain-English verdict, findings, and plan. No em dashes. About a 6th-grade reading level.
 */

import type { ScorecardFindings, ScorecardScores } from '../types'
import type { AiCard, V3Finding, V3PlanStep, MapsGridKeyword } from './types'

export function measuredLabel(scores: ScorecardScores): { earned: number; max: number } {
  const cats = Object.values(scores.details)
  return {
    earned: cats.reduce((s, c) => s + (c.score ?? 0), 0),
    max: cats.reduce((s, c) => s + (c.measuredMax ?? 0), 0),
  }
}

export function buildVerdict(input: {
  businessName: string
  findings: ScorecardFindings
  ai: AiCard[]
  site: { hasTelLink: boolean; hasForm: boolean } | null
}): string {
  const { findings, ai, site } = input
  const buyerAi = ai.filter((a) => a.kind === 'buyer' && a.checked)
  const named = buyerAi.filter((a) => a.mentioned).length
  const asked = buyerAi.length
  const noGbp = findings.gbpExists.value === 'none'
  const noPhone = site ? !site.hasTelLink : findings.tapToCall.value === false
  const noForm = site ? !site.hasForm : findings.bookingForm.value === 'none'

  if (noGbp && (noPhone || noForm) && asked > 0 && named === 0) {
    return `Buyers asking ChatGPT or Google for this kind of work are sent to other companies, and there is no Google listing${noPhone ? ', phone number' : ''}${noForm ? ' or form' : ''} for them to reach you.`
  }
  if (asked > 0 && named === 0) {
    return 'Buyers asking ChatGPT or Google who to call are pointed at other companies, not you.'
  }
  if (noGbp) {
    return 'There is no Google Business Profile for this business, so you cannot show up in Google Maps results.'
  }
  if (findings.sslValid.value === false) {
    return 'Browsers warn visitors that this site is not secure, so many people leave before they call.'
  }
  if (noPhone) {
    return 'A visitor on a phone cannot tap to call you from the first screen, so jobs leak before they start.'
  }
  const avg = findings.mapPackRank.value.avgRank
  if (avg === null || avg > 10) {
    return 'You are not showing in the Google Maps pack for your main searches, so nearby buyers find someone else first.'
  }
  return 'Your digital presence has leaks that cost you jobs before a buyer ever talks to you.'
}

export function buildFindings(input: {
  findings: ScorecardFindings
  ai: AiCard[]
  mapsGrid: { keywords: MapsGridKeyword[] }
  site: { hasTelLink: boolean; hasForm: boolean; chatVendors: string[] } | null
  businessName: string
  measuredAtLabel: string
}): V3Finding[] {
  const out: V3Finding[] = []
  const { findings, ai, mapsGrid, site, measuredAtLabel } = input

  const buyer = ai.filter((a) => a.kind === 'buyer' && a.checked)
  if (buyer.length) {
    const named = buyer.filter((a) => a.mentioned).length
    const instead = unique(buyer.flatMap((a) => a.namedInstead)).slice(0, 4)
    out.push({
      title: `${named} of ${buyer.length} AI answers name you`,
      fact: instead.length
        ? `We asked ChatGPT, Gemini and Google AI Overview buyer questions. They named ${instead.join(', ')} instead.`
        : `We asked ${buyer.length} buyer questions across AI engines. You were named in ${named}.`,
      why: 'More buyers ask an AI first and only look at the names it gives them.',
      receipt: `Rendered from stored AI answers, ${measuredAtLabel}.`,
    })
  }

  if (findings.gbpExists.value === 'none') {
    out.push({
      title: 'No Google Business Profile found',
      fact: 'A Google Business Profile lookup and a Maps search did not return a listing that matches this business.',
      why: 'Without a profile, you cannot appear in the local Map pack or collect Google reviews.',
      receipt: `DataForSEO Google Business Profile lookup, ${measuredAtLabel}.`,
    })
  }

  const grid = mapsGrid.keywords[0]
  if (grid && grid.points > 0 && grid.foundPoints === 0) {
    out.push({
      title: `Not in the top 20 at ${grid.points} of ${grid.points} map points`,
      fact: grid.leader
        ? `For "${grid.keyword}", ${grid.leader} held the #1 pin at ${grid.leaderPoints} of ${grid.points} points we checked.`
        : `For "${grid.keyword}", you were not in the top 20 at any of the ${grid.points} points we checked.`,
      why: 'People searching nearby see the businesses at the top of the map, not a company that does not appear.',
      receipt: `DataForSEO Google Maps grid, ${measuredAtLabel}. Rendered pins, not a map screenshot.`,
    })
  }

  if (site && !site.hasTelLink) {
    out.push({
      title: 'No tap-to-call number on the site we fetched',
      fact: site.hasForm
        ? 'The homepage we fetched has a form but no tel: link a phone can tap.'
        : 'The homepage we fetched has no tel: link and no quote form near the top.',
      why: 'On a phone, if calling takes extra taps, a lot of people hang up and call the next company.',
      receipt: `Homepage HTML fetch, ${measuredAtLabel}. Not a headed-browser screenshot.`,
    })
  } else if (findings.tapToCall.value === false) {
    out.push({
      title: 'No tap-to-call near the top',
      fact: 'We did not find a phone link a visitor can tap from the first screen.',
      why: 'On a phone, extra work to call you is extra jobs lost.',
      receipt: `Homepage HTML fetch, ${measuredAtLabel}.`,
    })
  }

  const reviews = findings.reviewCount.value
  if (reviews.competitorMedian > 0 && reviews.count < reviews.competitorMedian * 0.5) {
    out.push({
      title: `You have ${reviews.count} Google reviews vs ${Math.round(reviews.competitorMedian)} for the typical competitor`,
      fact: 'Buyers and AI assistants both use review count as a trust shortcut.',
      why: 'When two shops look similar, people pick the one with more recent reviews.',
      receipt: `Google review counts from Maps / Business Profile, ${measuredAtLabel}.`,
    })
  }

  return out.slice(0, 5)
}

export function buildWorking(findings: ScorecardFindings): string | null {
  if (findings.sslValid.value === true) {
    return 'The site opens over HTTPS with a valid certificate, so browsers do not show a security warning.'
  }
  if (findings.emailAuth.value.spf && findings.emailAuth.value.dmarc) {
    return 'SPF and DMARC are set on the domain, which helps your email stay out of spam.'
  }
  if (findings.gbpExists.value === 'claimed') {
    return 'A Google Business Profile exists and is claimed.'
  }
  return null
}

export function buildPlan(input: {
  findings: ScorecardFindings
  aiNamed: number
  aiAsked: number
}): V3PlanStep[] {
  const steps: V3PlanStep[] = []
  if (input.findings.gbpExists.value !== 'claimed') {
    steps.push({
      title: 'Create and verify your Google Business Profile',
      body: 'Add your category, hours, photos and website, so Google Maps and AI answers have something to show when buyers search for you.',
    })
  }
  if (input.findings.tapToCall.value !== true || input.findings.bookingForm.value === 'none' || input.findings.bookingForm.value === null) {
    steps.push({
      title: 'Give buyers a way to reach you',
      body: 'Put a tap-to-call number in the menu, add a short quote form, and put one clear button on the first screen of a phone.',
    })
  }
  if (input.aiAsked > 0 && input.aiNamed === 0) {
    steps.push({
      title: 'Give AI something to cite',
      body: 'Collect Google reviews, get listed on Yelp and BBB, and add structured data (schema markup) that tells Google who you are.',
    })
  } else {
    steps.push({
      title: 'Show up where buyers already look',
      body: 'Tighten your Google profile, add fresh reviews, and make sure your name, address and phone match on every listing.',
    })
  }
  return steps.slice(0, 3)
}

export function ptStamp(iso: string): string {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
    return `${fmt.format(new Date(iso))} PT`
  } catch {
    return iso
  }
}

function unique(items: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of items) {
    const k = item.toLowerCase()
    if (seen.has(k)) continue
    seen.add(k)
    out.push(item)
  }
  return out
}
