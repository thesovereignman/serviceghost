import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTradeV2, orderedCallTypes, sectionOrder, TRADES_V2 } from '@/lib/seo/pseo/trade-v2'
import { getTrade, TRADES } from '@/lib/seo/pseo/trades'

function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(allStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings)
  return []
}

describe('trade template v2 content', () => {
  it('covers all 23 trades, each an existing trade', () => {
    expect(TRADES_V2.map((t) => t.slug).sort()).toEqual(TRADES.map((t) => t.slug).sort())
    expect(TRADES_V2).toHaveLength(23)
    for (const t of TRADES_V2) expect(getTrade(t.slug)).toBeDefined()
  })

  it('names the trade and the category in an H1 of 8 words or fewer', () => {
    for (const t of TRADES_V2) {
      expect(t.h1.split(/\s+/).length, t.slug).toBeLessThanOrEqual(8)
      expect(t.h1, t.slug).toMatch(/^Answering service for /)
      expect(t.hook.length, t.slug).toBeGreaterThan(20)
    }
  })

  it('never says "Real X jobs" or captions photos as samples', () => {
    for (const t of TRADES_V2) {
      const all = allStrings(t).join(' ')
      expect(all, t.slug).not.toMatch(/Real [a-z]+ jobs|Illustrative photo|not a real customer/i)
    }
  })

  it('gives every trade its own hero and scene, with specific alt text and files under 250 KB', () => {
    const seen = new Set<string>()
    for (const t of TRADES_V2) {
      for (const img of [t.hero, t.scene]) {
        expect(img.src, t.slug).toMatch(new RegExp(`/trades/${t.slug}/`))
        expect(seen.has(img.src), img.src).toBe(false)
        seen.add(img.src)
        expect(img.alt.split(' ').length, img.src).toBeGreaterThanOrEqual(6)
        expect(statSync(join(process.cwd(), 'public', img.src)).size, img.src).toBeLessThan(250_000)
      }
    }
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

  it('leads estimate trades with first response and lists the urgent call last', () => {
    expect(sectionOrder('estimate')[0]).toBe('followup')
    const emg = sectionOrder('emergency')
    expect(emg.indexOf('calls')).toBeLessThan(emg.indexOf('followup'))
    expect(getTradeV2('roofing')?.mode).toBe('emergency')
    expect(getTradeV2('painting')?.mode).toBe('estimate')
    for (const t of TRADES_V2.filter((x) => x.mode === 'estimate')) {
      expect(orderedCallTypes(t).at(-1)?.kind, t.slug).toMatch(/Emergency|Urgent/)
    }
  })

  it('keeps the template components free of dashes, arrows and unpublished prices', () => {
    for (const f of ['TradePageV2.tsx', 'StickyFixBarV2.tsx']) {
      const src = readFileSync(join(process.cwd(), 'components/trade-v2', f), 'utf8')
      expect(src, f).not.toMatch(/[\u2013\u2014\u2192\u2190\u2713\u2714\u2728]/)
      expect(src, f).not.toMatch(/Illustrative photo|Sample UI|Example write-up/)
      for (const p of src.match(/\$[\d,]+/g) ?? []) expect(['$4,997', '$497', '$4,970']).toContain(p)
    }
  })

  it('repeats the primary CTA in the hero, mid page, offer and closer', () => {
    const src = readFileSync(join(process.cwd(), 'components/trade-v2/TradePageV2.tsx'), 'utf8')
    for (const where of ['hero', 'mid', 'offer', 'closer']) expect(src).toContain(`where="${where}"`)
  })
})
