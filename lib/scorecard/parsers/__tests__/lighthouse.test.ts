import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import { parseLighthouse } from '../lighthouse'

describe('parseLighthouse', () => {
  it('reads the local mobile run (certificate warning skipped)', () => {
    const lh = parseLighthouse(loadFixture('lighthouse-local-mobile-advanced-prop-tech_e9bf.json'))
    expect(lh.formFactor).toBe('mobile')
    expect(lh.error).toBeNull()
    expect(lh.performance).toBe(58)
    expect(lh.lcpMs).toBeCloseTo(12926, 0)
    expect(lh.cls).toBeCloseTo(0.0512, 4)
    expect(lh.inpMs).toBeNull()
    expect(lh.viewport).toBe(true)
    expect(lh.legibleText).toBe(true)
    expect(lh.fetchTime).toBe('2026-10-08T06:28:23.482Z')
  })

  it('returns no measurements when the hosted run could not load the page', () => {
    const lh = parseLighthouse(loadFixture('dfs-lighthouse-mobile-advanced-prop-tech_69cf.json'))
    expect(lh.error).toBe('INSECURE_DOCUMENT_REQUEST')
    expect(lh.performance).toBeNull()
    expect(lh.lcpMs).toBeNull()
    expect(lh.cls).toBeNull()
    expect(lh.viewport).toBeNull()
  })
})
