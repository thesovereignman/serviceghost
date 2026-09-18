import assert from 'node:assert/strict'
import test from 'node:test'
import { businessFoundationSchema, businessMeasureSchema, foundationHash, foundationReadiness } from './business-foundation'

const measure = (unit = 'USD') => ({ value: null, unit, basis: 'unknown' as const, source: 'Not connected', observedAt: null, limitations: 'Must be confirmed' })
const fixture = () => ({
  business: { name: 'Synthetic test business', industry: 'Repair', serviceArea: 'Test area', services: 'Repairs' },
  customers: { bestFit: 'Repeat customers', poorFit: 'Outside service area', buyingTriggers: 'Equipment failure' },
  positioning: { offer: 'Repairs', differentiation: 'To validate', evidenceOfValue: 'Not yet established' },
  voice: { tone: 'Direct', example: 'Request an estimate', prohibitedClaims: 'No unsupported guarantees' },
  economics: { currency: 'USD', averageCollectedRevenuePerJob: measure(), averageDirectCostPerJob: measure(), monthlyMarketingBudget: measure() },
  capacity: { weeklyAvailable: measure('jobs/week'), weeklyCommitted: measure('jobs/week'), ownerHoursAvailable: measure('hours/week'), constraints: 'One technician' },
  goal: { metric: 'Qualified calls', baseline: measure('calls/week'), target: 5, direction: 'increase' as const, dueAt: '2030-01-01T00:00:00Z', whyItMatters: 'Validate demand' },
  nonNegotiables: 'Owner approves spend',
})

test('unknown inputs are valid but remain explicit readiness gaps', () => {
  assert.equal(businessFoundationSchema.safeParse(fixture()).success, true)
  assert.equal(foundationReadiness(fixture(), new Date('2029-01-01')).length, 7)
})

test('zero is a measured value, not an unknown or blank', () => {
  const zero = { ...measure(), value: 0, basis: 'measured', observedAt: '2029-01-01T00:00:00Z' }
  assert.equal(businessMeasureSchema.parse(zero).value, 0)
  assert.equal(businessMeasureSchema.safeParse({ ...zero, basis: 'unknown' }).success, false)
  assert.equal(businessMeasureSchema.safeParse({ ...zero, value: null }).success, false)
  assert.equal(businessMeasureSchema.safeParse({ ...zero, observedAt: null }).success, false)
})

test('incompatible money and capacity units are rejected', () => {
  const value = fixture()
  value.economics.monthlyMarketingBudget.unit = 'EUR'
  value.capacity.weeklyCommitted.unit = 'hours/week'
  const parsed = businessFoundationSchema.safeParse(value)
  assert.equal(parsed.success, false)
  if (!parsed.success) assert.equal(parsed.error.issues.length, 2)
})

test('fingerprint is independent of top-level insertion order and changes with content', () => {
  const value = fixture()
  assert.equal(foundationHash(value), foundationHash(Object.fromEntries(Object.entries(value).reverse())))
  assert.notEqual(foundationHash(value), foundationHash({ ...value, nonNegotiables: 'No outbound messaging' }))
})

test('future observations and expired goals are surfaced without fabricating corrections', () => {
  const value = businessFoundationSchema.parse(fixture())
  value.goal.baseline.observedAt = '2031-01-01T00:00:00Z'
  const gaps = foundationReadiness(value, new Date('2030-02-01'))
  assert.ok(gaps.includes('baseline: future observation'))
  assert.ok(gaps.includes('goal: deadline has passed'))
})
