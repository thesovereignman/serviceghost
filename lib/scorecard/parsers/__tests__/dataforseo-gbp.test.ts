import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import { parseGBPResponse } from '../dataforseo-gbp'

describe('parseGBPResponse', () => {
  it('parses the unclaimed Advanced Prop Tech listing', () => {
    const gbp = parseGBPResponse(loadFixture('gbp-advanced-prop-tech.json'))
    expect(gbp.exists).toBe(true)
    expect(gbp.isClaimed).toBe(false)
    expect(gbp.name).toBe('Advanced Prop Tech')
    expect(gbp.hasHours).toBe(false)
    expect(gbp.photos).toBe(1)
    expect(gbp.categories).toEqual([])
    expect(gbp.description).toBeNull()
    expect(gbp.website).toBe('https://www.advancedproptech.com/contact/')
    expect(gbp.services).toEqual([])
    expect(gbp.rating).toBeNull()
    expect(gbp.reviewCount).toBeNull()
    expect(gbp.phone).toBe('+1770-674-0700')
    expect(gbp.cid).toBe('528450036900016078')
  })

  it('returns not-found when the task has no listing', () => {
    const gbp = parseGBPResponse({ tasks: [{ status_code: 20000, result: [{ datetime: '2026-10-08 00:00:00 +00:00', items: [] }] }] })
    expect(gbp.exists).toBe(false)
    expect(gbp.fetchedAt).toBe('2026-10-08 00:00:00 +00:00')
  })
})
