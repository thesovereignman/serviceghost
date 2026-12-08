import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTradeV2, sectionOrder, TRADES_V2 } from '@/lib/seo/pseo/trade-v2'
import { getTrade } from '@/lib/seo/pseo/trades'

function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(allStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings)
  return []
}

describe('trade template v2 content', () => {
  it('covers roofing, HVAC, plumbing and electrical, each an existing trade', () => {
    expect(TRADES_V2.map((t) => t.slug).sort()).toEqual(['electrical', 'hvac', 'plumbing', 'roofing'])
    for (const t of TRADES_V2) expect(getTrade(t.slug)).toBeDefined()
  })

  it('has no em dashes, en dashes, arrows or glyph checkmarks', () => {
    for (const t of TRADES_V2) {
      for (const str of allStrings(t)) expect(str, `${t.slug}: ${str}`).not.toMatch(/[\u2013\u2014\u2192\u2190\u2713\u2714\u2728]/)
    }
  })

  it('only quotes the published prices and offer names', () => {
    for (const t of TRADES_V2) {
      const prices = allStrings(t).join(' ').match(/\$[\d,]+/g) ?? []
      for (const p of prices) expect(['$4,997', '$497', '$4,970']).toContain(p)
      expect(allStrings(t).join(' ')).not.toMatch(/Ghost Managed|guarantee/i)
    }
  })

  it('uses only images that exist, and trade images only on their own trade', () => {
    for (const t of TRADES_V2) {
      for (const img of [t.hero.src, t.scene.src]) {
        expect(existsSync(join(process.cwd(), 'public', img))).toBe(true)
        const m = img.match(/\/trades\/([^/]+)\//)
        if (m) expect(m[1]).toBe(t.slug)
      }
    }
  })

  it('leads estimate trades with first response, not urgency', () => {
    const est = sectionOrder('estimate')
    expect(est.indexOf('estimate')).toBeLessThan(est.indexOf('callTypes'))
    expect(est.indexOf('season')).toBeGreaterThan(est.indexOf('offer'))
    const emg = sectionOrder('emergency')
    expect(emg.indexOf('callTypes')).toBeLessThan(emg.indexOf('estimate'))
    expect(getTradeV2('roofing')?.mode).toBe('emergency')
  })

  it('keeps the template components free of dashes, arrows and unpublished prices', () => {
    for (const f of ['TradePageV2.tsx', 'StickyFixBarV2.tsx']) {
      const src = readFileSync(join(process.cwd(), 'components/trade-v2', f), 'utf8')
      expect(src, f).not.toMatch(/[\u2013\u2014\u2192\u2190\u2713\u2714\u2728]/)
      for (const p of src.match(/\$[\d,]+/g) ?? []) expect(['$4,997', '$497', '$4,970']).toContain(p)
    }
  })

  it('repeats the primary CTA in the hero, mid page, offer and closer', () => {
    const src = readFileSync(join(process.cwd(), 'components/trade-v2/TradePageV2.tsx'), 'utf8')
    for (const where of ['hero', 'mid', 'offer', 'closer']) expect(src).toContain(`where="${where}"`)
  })
})
