import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SITEMAP_LASTMOD, PSEO_LASTMOD } from '@/lib/seo/lastmod'
import { TRADES_V2 } from '@/lib/seo/pseo/trade-v2'
import { TRADES, getTrade } from '@/lib/seo/pseo/trades'

// Same precedence app/(marketing)/for/[trade]/page.tsx uses in generateMetadata.
function resolved(slug: string) {
  const trade = getTrade(slug)!
  const v2 = TRADES_V2.find((t) => t.slug === slug)!
  return {
    title: trade.seoTitle ?? v2.seoTitle,
    description: trade.metaDescription ?? v2.metaDescription,
    fromTradesTs: !!trade.seoTitle,
  }
}

describe('trade page titles and descriptions', () => {
  it('keeps every title at 60 characters or fewer and every description at 160 or fewer', () => {
    for (const t of TRADES) {
      const m = resolved(t.slug)
      expect(m.title.length, `${t.slug} title`).toBeLessThanOrEqual(60)
      expect(m.description.length, `${t.slug} description`).toBeLessThanOrEqual(160)
    }
  })

  it('gives each trade its own description instead of the generic template line', () => {
    const seen = new Set<string>()
    for (const t of TRADES) {
      const { description } = resolved(t.slug)
      expect(description, t.slug).not.toMatch(/^Answering service and website for /)
      expect(seen.has(description), `${t.slug} duplicates another description`).toBe(false)
      seen.add(description)
    }
  })

  it('has no dashes, arrows or guarantee wording in trade descriptions', () => {
    for (const t of TRADES) {
      const { title, description } = resolved(t.slug)
      expect(`${title} ${description}`, t.slug).not.toMatch(/[\u2013\u2014\u2192\u2190]|guarantee/i)
    }
  })

  it('leaves the hand-written Super SEO titles and descriptions as written', () => {
    const wanted: Record<string, string> = {
      generators: 'Generator Answering Service for Installers | Service Ghost',
      'pool-spa': 'Pool and Hot Tub Answering Service | Service Ghost',
      flooring: 'Flooring Answering Service for Missed Calls | Service Ghost',
      fencing: 'Fence Contractor Answering Service | Service Ghost',
      'appliance-repair': 'Appliance Repair Answering Service + Website | Service Ghost',
    }
    for (const [slug, title] of Object.entries(wanted)) {
      expect(resolved(slug).title).toBe(title)
      expect(resolved(slug).fromTradesTs, slug).toBe(true)
    }
  })
})

describe('trade page FAQs', () => {
  it('keeps six FAQs on roofing, HVAC, plumbing and electrical, with no free-work deadline promise', () => {
    for (const slug of ['roofing', 'hvac', 'plumbing', 'electrical']) {
      const v2 = TRADES_V2.find((t) => t.slug === slug)!
      expect(v2.faqs, slug).toHaveLength(6)
      expect(new Set(v2.faqs.map((f) => f.question)).size, slug).toBe(6)
      expect(JSON.stringify(v2.faqs), slug).not.toMatch(/work free|guarantee/i)
      expect(v2.faqs[v2.faqs.length - 1].question, slug).toMatch(/^How much does it cost/)
    }
  })
})

describe('sitemap lastmod', () => {
  it('uses the day the redesign copy shipped for the pages it changed', () => {
    for (const path of ['/', '/pricing', '/ghost-system', '/ghost-care', '/how-it-works', '/about', '/book', '/assessment', '/for', '/work/grow-moringa']) {
      expect(SITEMAP_LASTMOD[path], path).toBe('2026-12-08')
    }
    expect(PSEO_LASTMOD).toBe('2026-12-08')
  })
})

describe('/trades redirect', () => {
  it('sends /trades to /for with a 301', async () => {
    const config = (await import('../../../next.config')).default
    const rules = await config.redirects!()
    expect(rules).toContainEqual({ source: '/trades', destination: '/for', statusCode: 301 })
  })
})

describe('page weight', () => {
  const root = join(__dirname, '../../../public/daylight/img')
  it('keeps the older home photos under 250 KB', () => {
    for (const n of ['S10-A', 'S11-A', 'S9-A', 'S3-B-glow', 'S4-C', 'S3-C', 'S4-B', 'S7-A-report']) {
      expect(statSync(join(root, `${n}.jpg`)).size, n).toBeLessThan(250 * 1024)
    }
  })

  it('has a thumbnail under 60 KB for every trade card on /for', () => {
    for (const t of TRADES_V2) {
      const thumb = join(root, 'trades', t.slug, `${t.slug}-thumb.jpg`)
      expect(existsSync(thumb), t.slug).toBe(true)
      expect(statSync(thumb).size, t.slug).toBeLessThan(60 * 1024)
      expect(t.hero.src, t.slug).toMatch(/-hero\.jpg$/)
    }
  })

  it('lazy-loads the home page images below the first screen', () => {
    const home = readFileSync(join(__dirname, '../../../components/daylight/content/index.tsx'), 'utf8')
    const imgs = home.match(/<img [^>]*>/g) ?? []
    const below = imgs.filter((i) => !i.includes('className="phone"'))
    expect(below.length).toBeGreaterThan(5)
    for (const i of below) expect(i).toContain('loading="lazy"')
  })
})

describe('Grow Moringa label', () => {
  it('uses the honest co-founder label on the four pages that showed the client result card', () => {
    for (const f of ['pricing', 'ghost-system', 'how-it-works', 'ai-answering-service-for-contractors']) {
      const src = readFileSync(join(__dirname, `../../../components/daylight/content/${f}.tsx`), 'utf8')
      expect(src, f).toContain('Grow Moringa · a business Jason co-founded')
      expect(src, f).not.toContain('Client result')
    }
  })
})
