import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { usesLiveSiteChrome } from '../live-chrome-paths'

/** Paths that currently 301 to / via the acquisition catch-all. */
const LEGACY_301_HREFS = [
  '/about',
  '/ai-answering-service-for-contractors',
  '/contact',
  '/for',
  '/for/appliance-repair',
  '/for/concrete-paving',
  '/for/electrical',
  '/for/fencing',
  '/for/flooring',
  '/for/foundation-waterproofing',
  '/for/garage-doors',
  '/for/generators',
  '/for/hvac',
  '/for/insulation',
  '/for/landscaping',
  '/for/locksmith',
  '/for/painting',
  '/for/pest-control',
  '/for/plumbing',
  '/for/pool-spa',
  '/for/remodeling',
  '/for/restoration',
  '/for/roofing',
  '/for/siding',
  '/for/solar',
  '/for/tree-service',
  '/for/windows-doors',
  '/ghost-care',
  '/ghost-system',
  '/how-it-works',
  '/pricing',
] as const

describe('usesLiveSiteChrome', () => {
  it('enables live chrome for assessment routes', () => {
    expect(usesLiveSiteChrome('/assessment')).toBe(true)
    expect(usesLiveSiteChrome('/assessment/start')).toBe(true)
  })

  it('enables live chrome for book routes', () => {
    expect(usesLiveSiteChrome('/book')).toBe(true)
    expect(usesLiveSiteChrome('/book/confirmed')).toBe(true)
  })

  it('leaves other marketing routes on the full daylight chrome for now', () => {
    expect(usesLiveSiteChrome('/privacy')).toBe(false)
    expect(usesLiveSiteChrome('/terms')).toBe(false)
  })
})

describe('live site chrome hrefs', () => {
  it('does not include the 31 legacy URLs that 301 to /', () => {
    const source = readFileSync(
      join(process.cwd(), 'components/daylight/live-site-chrome.tsx'),
      'utf8'
    )
    for (const href of LEGACY_301_HREFS) {
      expect(source).not.toContain(`"${href}"`)
      expect(source).not.toContain(`'${href}'`)
      expect(source).not.toContain(`href="${href}"`)
      expect(source).not.toContain(`href={'${href}'}`)
    }
  })
})
