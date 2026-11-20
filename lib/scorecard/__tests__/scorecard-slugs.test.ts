import { readdirSync, statSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { STATIC_V3_PAGES } from '@/lib/scorecard/static-v3-pages'
import {
  SCORECARD_PUBLIC_ORIGIN,
  SCORECARD_SLUGS,
  applyScorecardCanonical,
  getScorecardSlug,
  hasScorecardSlugSuffix,
  isScorecardSlugFormat,
  scorecardCanonicalUrlForProspectId,
  scorecardHtmlPathForSlug,
  scorecardSlugRewrites,
  scorecardSlugTracingIncludes,
  scorecardSlugUrl,
} from '@/lib/scorecard-slugs'

function topLevelAppSegments(appDir: string): string[] {
  const segments = new Set<string>()

  function walk(dir: string, urlParts: string[]) {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      if (statSync(full).isDirectory()) {
        if (name.startsWith('(') && name.endsWith(')')) {
          walk(full, urlParts)
          continue
        }
        walk(full, [...urlParts, name])
        continue
      }
      if (name === 'page.tsx' || name === 'page.ts' || name === 'route.ts' || name === 'route.js') {
        if (urlParts[0] && !urlParts[0].startsWith('[') && !urlParts[0].startsWith('...')) {
          segments.add(urlParts[0])
        }
      }
    }
  }

  walk(appDir, [])
  return [...segments].sort()
}

describe('scorecard slug format', () => {
  it('accepts only kebab-case paths ending in -score or -full-report', () => {
    expect(isScorecardSlugFormat('alyeska-builders-score')).toBe(true)
    expect(isScorecardSlugFormat('alyeska-builders-full-report')).toBe(true)
    expect(isScorecardSlugFormat('hyph-mind-score')).toBe(true)
    expect(isScorecardSlugFormat('foo-score')).toBe(true)
    expect(isScorecardSlugFormat('aptspeed-scorecard')).toBe(false)
    expect(hasScorecardSlugSuffix('aptspeed-scorecard')).toBe(false)
    expect(isScorecardSlugFormat('book')).toBe(false)
    expect(isScorecardSlugFormat('Alyeska-Builders-score')).toBe(false)
    expect(isScorecardSlugFormat('alyeska_builders-score')).toBe(false)
    expect(isScorecardSlugFormat('')).toBe(false)
  })

  it('looks up only published slugs', () => {
    expect(getScorecardSlug('alyeska-builders-score')?.prospectId).toBe(
      '3db4533e-51fa-4690-ace7-5372e52aee07',
    )
    expect(getScorecardSlug('alyeska-builders-full-report')?.prospectId).toBe(
      '4f764938-13e9-4477-b11d-03257355cfb6',
    )
    expect(getScorecardSlug('hyph-mind-score')?.prospectId).toBe(
      'aeb1056f-f6f7-4fd4-8dc2-a92454ced8d2',
    )
    expect(getScorecardSlug('proceed-access-score')?.prospectId).toBe(
      '6d7c0a3a-4202-4d6a-a193-a5cf84c51027',
    )
    expect(getScorecardSlug('i-do-floors-score')?.kind).toBe('teaser')
    expect(getScorecardSlug('american-pipelining-solutions-score')?.rewritePath).toBe(
      '/scorecard/50ff724e-7be5-4f4a-91ce-9a272bc75b10',
    )
    expect(getScorecardSlug('foo-score')).toBeUndefined()
    expect(getScorecardSlug('aptspeed-scorecard')).toBeUndefined()
    expect(getScorecardSlug('book')).toBeUndefined()
  })
})

describe('SCORECARD_SLUGS map', () => {
  it('has unique slugs and prospect ids, valid format, and existing HTML files', () => {
    const slugs = SCORECARD_SLUGS.map((entry) => entry.slug)
    const ids = SCORECARD_SLUGS.map((entry) => entry.prospectId)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(new Set(ids).size).toBe(ids.length)

    for (const entry of SCORECARD_SLUGS) {
      expect(isScorecardSlugFormat(entry.slug), entry.slug).toBe(true)
      if (entry.rewritePath) {
        expect(entry.rewritePath, entry.slug).toBe(`/scorecard/${entry.prospectId}`)
        expect(scorecardHtmlPathForSlug(entry), entry.slug).toBeUndefined()
        continue
      }
      const htmlPath = scorecardHtmlPathForSlug(entry)
      expect(htmlPath, entry.slug).toBe(STATIC_V3_PAGES[entry.prospectId])
      expect(htmlPath, entry.slug).toBeTruthy()
      expect(existsSync(join(process.cwd(), htmlPath!)), htmlPath).toBe(true)
    }
  })

  it('does not collide with existing top-level app routes, including /aptspeed-scorecard', () => {
    const reserved = topLevelAppSegments(join(process.cwd(), 'app'))
    expect(reserved).toContain('aptspeed-scorecard')
    expect(reserved).toContain('book')
    expect(reserved).toContain('scorecard')
    for (const entry of SCORECARD_SLUGS) {
      expect(reserved, entry.slug).not.toContain(entry.slug)
    }
  })

  it('builds public URLs and tracing includes', () => {
    expect(scorecardSlugUrl('hyph-mind-score')).toBe(`${SCORECARD_PUBLIC_ORIGIN}/hyph-mind-score`)
    expect(scorecardCanonicalUrlForProspectId('3db4533e-51fa-4690-ace7-5372e52aee07')).toBe(
      `${SCORECARD_PUBLIC_ORIGIN}/alyeska-builders-score`,
    )
    expect(scorecardCanonicalUrlForProspectId('6d7c0a3a-4202-4d6a-a193-a5cf84c51027')).toBe(
      `${SCORECARD_PUBLIC_ORIGIN}/proceed-access-score`,
    )
    expect(scorecardCanonicalUrlForProspectId('00000000-0000-0000-0000-000000000000')).toBeUndefined()
    const tracing = scorecardSlugTracingIncludes().sort()
    expect(tracing).toContain('./content/scorecard-v3/alyeska-teaser.html')
    expect(tracing).toContain('./content/scorecard-v3/proceed-access.html')
    expect(tracing).toContain('./content/scorecard-v3/i-do-floors-co-full.html')
    expect(tracing).not.toContain(undefined as unknown as string)
    expect(new Set(tracing).size).toBe(tracing.length)
    for (const entry of SCORECARD_SLUGS) {
      const htmlPath = scorecardHtmlPathForSlug(entry)
      if (htmlPath) expect(tracing).toContain(`./${htmlPath}`)
      else expect(entry.rewritePath, entry.slug).toBeTruthy()
    }
    const rewrites = scorecardSlugRewrites()
    expect(rewrites).toEqual(
      SCORECARD_SLUGS.filter((entry) => entry.rewritePath).map((entry) => ({
        source: `/${entry.slug}`,
        destination: entry.rewritePath as string,
      })),
    )
    expect(rewrites.map((row) => row.source)).toEqual(
      expect.arrayContaining([
        '/american-pipelining-solutions-score',
        '/mission-plumbing-score',
        '/your-own-bpo-score',
      ]),
    )
  })
})

describe('applyScorecardCanonical', () => {
  it('inserts canonical and og:url after the robots meta and replaces existing tags', () => {
    const html =
      '<!DOCTYPE html><html><head><title>Alyeska Builders · Digital presence scorecard · Service Ghost</title><meta content="noindex" name="robots"/><link rel="canonical" href="https://old.example/x"/><meta property="og:url" content="https://old.example/x"/></head><body>65/100</body></html>'
    const out = applyScorecardCanonical(html, 'https://serviceghost.ai/alyeska-builders-score')
    expect(out).toContain('<link rel="canonical" href="https://serviceghost.ai/alyeska-builders-score"/>')
    expect(out).toContain('<meta property="og:url" content="https://serviceghost.ai/alyeska-builders-score"/>')
    expect(out).not.toContain('https://old.example/x')
    expect(out).toContain('name="robots"')
    expect(out.indexOf('name="robots"')).toBeLessThan(out.indexOf('rel="canonical"'))
  })
})
