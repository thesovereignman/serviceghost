import { describe, expect, it } from 'vitest'
import { TRADES } from '@/lib/seo/pseo/trades'
import {
  SOLUTIONS_SEE_ALL,
  isSolutionsPath,
  solutionsWhat,
  solutionsWho,
} from '../solutions-menu'

describe('solutions menu', () => {
  it('lists every live /for trade with a one-line description', () => {
    const who = solutionsWho()
    expect(who.map((e) => e.href)).toEqual(TRADES.map((t) => `/for/${t.slug}`))
    for (const entry of who) {
      expect(entry.label.length).toBeGreaterThan(0)
      expect(entry.description.length).toBeGreaterThan(10)
      expect(entry.description).not.toMatch(/\u2014/)
      expect(entry.description + entry.label).not.toMatch(/HighLevel|GoHighLevel|GHL/i)
    }
  })

  it('lists only existing solution pages and a See all trades link', () => {
    expect(solutionsWhat().map((e) => e.href)).toEqual([
      '/ai-answering-service-for-contractors',
      '/ghost-system',
      '/ghost-care',
      '/how-it-works',
      '/assessment',
    ])
    expect(SOLUTIONS_SEE_ALL.href).toBe('/for')
    for (const entry of solutionsWhat()) {
      expect(entry.description).not.toMatch(/\u2014/)
      expect(entry.description + entry.label).not.toMatch(/HighLevel|GoHighLevel|GHL/i)
    }
  })

  it('marks trade and offer paths as Solutions, not the leftover top-level pages', () => {
    expect(isSolutionsPath('/for/plumbing')).toBe(true)
    expect(isSolutionsPath('/ghost-system')).toBe(true)
    expect(isSolutionsPath('/pricing')).toBe(false)
    expect(isSolutionsPath('/')).toBe(false)
  })
})
