/**
 * IG following → local contractor lead list (Bay Area / East Bay).
 *
 * Pipeline:
 *   1. Pull the accounts a seed IG profile follows (third-party Apify actor,
 *      set IG_FOLLOWING_ACTOR — Apify's official IG scrapers don't return
 *      follow lists, and most that do need a session cookie).
 *   2. Enrich every handle with apify/instagram-profile-scraper (bio, URL,
 *      category, business contact fields when public).
 *   3. Keep contractors; tag Bay Area / East Bay from bio + category text.
 *   4. One lookalike hop: scrape `relatedProfiles` of the contractor hits.
 *   5. Write CSV.
 *
 * Run:
 *   APIFY_TOKEN=... IG_FOLLOWING_ACTOR=<owner~actor> \
 *     node --import=tsx scripts/ig-following-leads.ts outofordinarydevelopment
 *
 * Optional env:
 *   IG_FOLLOWING_INPUT  JSON input for the following actor; `{seed}` is
 *                       replaced with the username. Default: {"usernames":["{seed}"],"resultsLimit":2000}
 *   IG_LOOKALIKE_HOP    "0" to skip step 4.
 *   OUT                 output path (default: out/ig-leads-<seed>.csv)
 */

import { ApifyClient } from 'apify-client'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const PROFILE_ACTOR = 'apify/instagram-profile-scraper'

const CONTRACTOR_RE =
  /concrete|cement|flatwork|driveway|foundation|masonry|hardscape|paver|stamped|retaining wall|excavat|grading|general contractor|\bgc\b|contractor|construction|builder|build(?:s|ing)? |remodel|renovat|adu\b|roof|hvac|plumb|electric|framing|landscap|demolition|lic(?:ense)?\.? ?#|cslb/i

const BAY_RE =
  /bay ?area|east ?bay|\bsf\b|san francisco|oakland|berkeley|alameda|emeryville|richmond|el cerrito|san leandro|hayward|castro valley|fremont|union city|newark|pleasanton|livermore|dublin|san ramon|danville|walnut creek|concord|pleasant hill|martinez|lafayette|orinda|moraga|antioch|pittsburg|brentwood|oakley|vallejo|benicia|san mateo|redwood city|daly city|peninsula|san jose|south bay|marin|contra costa|alameda county|\b94[0-9]{3}\b|\b95[0-1][0-9]{2}\b/i

const EAST_BAY_RE =
  /east ?bay|oakland|berkeley|alameda|emeryville|richmond|el cerrito|san leandro|hayward|castro valley|fremont|union city|newark|pleasanton|livermore|dublin|san ramon|danville|walnut creek|concord|pleasant hill|martinez|lafayette|orinda|moraga|antioch|pittsburg|brentwood|oakley|contra costa|alameda county/i

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const PHONE_RE = /(?:\+?1[\s.-]?)?\(?\b[2-9]\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g

type Profile = Record<string, unknown>

function str(v: unknown): string {
  return typeof v === 'string' ? v : v == null ? '' : String(v)
}

function pick(p: Profile, ...keys: string[]): string {
  for (const k of keys) {
    const v = str(p[k]).trim()
    if (v) return v
  }
  return ''
}

function uniq(xs: string[]): string[] {
  return [...new Set(xs.map((x) => x.trim()).filter(Boolean))]
}

function csvCell(v: unknown): string {
  const s = str(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

async function runActor(client: ApifyClient, actor: string, input: unknown): Promise<Profile[]> {
  console.log(`→ ${actor}`)
  const run = await client.actor(actor).call(input)
  const { items } = await client.dataset(run.defaultDatasetId).listItems({ clean: true })
  console.log(`  ${items.length} items`)
  return items as Profile[]
}

async function scrapeProfiles(client: ApifyClient, usernames: string[]): Promise<Profile[]> {
  const out: Profile[] = []
  for (let i = 0; i < usernames.length; i += 200) {
    out.push(...(await runActor(client, PROFILE_ACTOR, { usernames: usernames.slice(i, i + 200) })))
  }
  return out
}

function toLead(p: Profile, source: string) {
  const bio = pick(p, 'biography', 'bio')
  const category = pick(p, 'businessCategoryName', 'category', 'categoryName')
  const text = `${pick(p, 'fullName')} ${bio} ${category} ${pick(p, 'businessAddressJson', 'address')}`
  const emails = uniq([
    pick(p, 'businessEmail', 'publicEmail', 'public_email', 'email'),
    ...(bio.match(EMAIL_RE) ?? []),
  ])
  const phones = uniq([
    pick(p, 'businessPhoneNumber', 'contactPhoneNumber', 'public_phone_number', 'phone'),
    ...(bio.match(PHONE_RE) ?? []),
  ])
  return {
    username: pick(p, 'username'),
    fullName: pick(p, 'fullName'),
    contractor: CONTRACTOR_RE.test(text),
    region: EAST_BAY_RE.test(text) ? 'East Bay' : BAY_RE.test(text) ? 'Bay Area' : '',
    category,
    followers: str(p.followersCount),
    posts: str(p.postsCount),
    isBusiness: str(p.isBusinessAccount),
    emails: emails.join('; '),
    phones: phones.join('; '),
    website: pick(p, 'externalUrl', 'external_url'),
    bio: bio.replace(/\s+/g, ' '),
    source,
    url: `https://www.instagram.com/${pick(p, 'username')}/`,
  }
}

async function main() {
  const seed = process.argv[2]?.replace(/^@/, '')
  const followingActor = process.env.IG_FOLLOWING_ACTOR
  if (!seed) throw new Error('Usage: ig-following-leads.ts <seed_username>')
  if (!process.env.APIFY_TOKEN) throw new Error('APIFY_TOKEN is not set')
  if (!followingActor) throw new Error('IG_FOLLOWING_ACTOR is not set (an Apify actor that lists who a profile follows)')

  const client = new ApifyClient({ token: process.env.APIFY_TOKEN })

  const inputTemplate = process.env.IG_FOLLOWING_INPUT ?? '{"usernames":["{seed}"],"resultsLimit":2000}'
  const following = await runActor(client, followingActor, JSON.parse(inputTemplate.replaceAll('{seed}', seed)))
  const handles = uniq(following.map((f) => pick(f, 'username', 'userName', 'handle', 'login')))
  if (!handles.length) throw new Error('Following actor returned no usernames — check its input/output shape')

  const profiles = await scrapeProfiles(client, handles)
  const leads = profiles.map((p) => toLead(p, `following:${seed}`))

  if (process.env.IG_LOOKALIKE_HOP !== '0') {
    const seen = new Set(leads.map((l) => l.username))
    const related = uniq(
      profiles
        .filter((p) => toLead(p, '').contractor)
        .flatMap((p) => (Array.isArray(p.relatedProfiles) ? (p.relatedProfiles as Profile[]) : []))
        .map((r) => pick(r, 'username'))
    ).filter((u) => !seen.has(u))
    if (related.length) {
      leads.push(...(await scrapeProfiles(client, related)).map((p) => toLead(p, 'lookalike')))
    }
  }

  const keep = leads
    .filter((l) => l.contractor)
    .sort((a, b) => Number(!a.region) - Number(!b.region) || Number(b.followers) - Number(a.followers))

  const out = process.env.OUT ?? `out/ig-leads-${seed}.csv`
  const cols = Object.keys(keep[0] ?? toLead({}, '')) as (keyof ReturnType<typeof toLead>)[]
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, [cols.join(','), ...keep.map((l) => cols.map((c) => csvCell(l[c])).join(','))].join('\n'))

  const local = keep.filter((l) => l.region).length
  console.log(`\n${handles.length} followed · ${leads.length} profiled · ${keep.length} contractors · ${local} tagged Bay Area`)
  console.log(`→ ${out}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
