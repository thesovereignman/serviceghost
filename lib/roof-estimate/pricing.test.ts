import { describe, expect, it } from 'vitest'
import { estimateRoofReplacement, formatUsd } from './pricing'

describe('estimateRoofReplacement', () => {
  const base = estimateRoofReplacement({
    sizeBand: 'typical',
    material: 'architectural',
    complexity: 'simple',
    stories: 1,
  })

  it('returns a positive, ordered range with medium confidence for a typical roof', () => {
    expect(base.low).toBeGreaterThan(0)
    expect(base.high).toBeGreaterThan(base.low)
    expect(base.confidence).toBe('medium')
  })

  it('prices a complex two-story metal roof above the base and drops confidence', () => {
    const metalComplex = estimateRoofReplacement({
      sizeBand: 'typical',
      material: 'metal',
      complexity: 'complex',
      stories: 2,
    })

    expect(metalComplex.low).toBeGreaterThan(base.low)
    expect(metalComplex.confidence).toBe('low')
  })

  it('raises confidence when the roof size is known', () => {
    const known = estimateRoofReplacement({
      sizeBand: 'typical',
      material: 'architectural',
      complexity: 'simple',
      stories: 1,
      knownSquares: 28,
    })

    expect(known.confidence).toBe('high')
  })
})

describe('formatUsd', () => {
  it('formats whole dollars with a thousands separator', () => {
    expect(formatUsd(10000)).toBe('$10,000')
  })
})
