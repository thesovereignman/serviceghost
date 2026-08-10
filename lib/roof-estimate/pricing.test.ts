import assert from 'node:assert/strict'
import { estimateRoofReplacement, formatUsd } from './pricing'

const base = estimateRoofReplacement({
  sizeBand: 'typical',
  material: 'architectural',
  complexity: 'simple',
  stories: 1,
})

assert.ok(base.low > 0)
assert.ok(base.high > base.low)
assert.equal(base.confidence, 'medium')

const metalComplex = estimateRoofReplacement({
  sizeBand: 'typical',
  material: 'metal',
  complexity: 'complex',
  stories: 2,
})

assert.ok(metalComplex.low > base.low)
assert.equal(metalComplex.confidence, 'low')

const known = estimateRoofReplacement({
  sizeBand: 'typical',
  material: 'architectural',
  complexity: 'simple',
  stories: 1,
  knownSquares: 28,
})

assert.equal(known.confidence, 'high')
assert.equal(formatUsd(10000), '$10,000')

console.log('roof-estimate pricing: ok')
