import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formInstant, formNumber, parseDecisionForm } from './decision-form'
import { briefHash } from './decisions'
import { fixtureBrief } from './decision-fixture'

function fixtureForm() {
  const brief = fixtureBrief()
  const data = new FormData()
  for (const [key, value] of Object.entries(brief)) {
    if (typeof value === 'string') data.set(key, value)
  }
  for (const [key, value] of Object.entries(brief.success)) data.set(`success.${key}`, value === null ? '' : String(value))
  for (const collection of ['evidence', 'options'] as const) {
    brief[collection].forEach((item, index) => {
      for (const [key, value] of Object.entries(item)) if (value !== undefined) data.set(`${collection}.${index}.${key}`, String(value))
    })
  }
  data.set('evidenceCount', String(brief.evidence.length))
  data.set('optionCount', String(brief.options.length))
  data.set('recommendedOptionIndex', '0')
  return { brief, data }
}

test('form roundtrip preserves all brief content and IDs', () => {
  const { brief, data } = fixtureForm()
  assert.deepEqual(parseDecisionForm(data), brief)
})
test('missing numbers never silently become zero', () => {
  const { data } = fixtureForm()
  data.delete('options.0.ownerHours')
  assert.ok(Number.isNaN(formNumber(data, 'options.0.ownerHours')))
  assert.throws(() => parseDecisionForm(data))
})
test('baseline zero remains distinct from unknown baseline', () => {
  const { data } = fixtureForm()
  assert.equal(parseDecisionForm(data).success.baseline, null)
  data.set('success.baseline', '0')
  assert.equal(parseDecisionForm(data).success.baseline, 0)
})
test('new entries receive IDs without relying on browser-generated identity', () => {
  const { data } = fixtureForm()
  data.delete('evidence.0.id'); data.delete('options.0.id'); data.delete('options.1.id')
  const result = parseDecisionForm(data)
  assert.equal(result.recommendedOptionId, result.options[0].id)
  assert.notEqual(result.options[0].id, result.options[1].id)
})
test('no recommendation is selected implicitly', () => {
  const { data } = fixtureForm()
  data.delete('recommendedOptionIndex')
  assert.throws(() => parseDecisionForm(data))
})
test('invalid collection counts are bounded before allocation', () => {
  const { data } = fixtureForm()
  data.set('evidenceCount', '1000000000')
  assert.throws(() => parseDecisionForm(data))
})
test('UTC minute and second input is interpreted explicitly, not in server timezone', () => {
  const data = new FormData()
  data.set('time', '2026-09-17T14:35')
  assert.equal(formInstant(data, 'time'), '2026-09-17T14:35:00Z')
  data.set('time', '2026-09-17T14:35:43')
  assert.equal(formInstant(data, 'time'), '2026-09-17T14:35:43Z')
})

test('an unattached evidence row omits the retrieval reference instead of sending an empty one', () => {
  const { brief, data } = fixtureForm()
  data.set('evidence.0.snapshotId', '')
  const parsed = parseDecisionForm(data)
  assert.equal(Object.prototype.hasOwnProperty.call(parsed.evidence[0], 'snapshotId'), false)
  assert.equal(briefHash(parsed), briefHash(brief))
})
test('a millisecond-precision retrieval instant survives the form unchanged', () => {
  // Bound instants travel in hidden inputs; the datetime-local path would slice
  // them to seconds and record a retrieval time the snapshot never had.
  const { data } = fixtureForm()
  data.set('evidence.0.snapshotId', '30000000-0000-4000-8000-000000000001')
  data.set('evidence.0.kind', 'reported')
  data.delete('evidence.0.sourceUrl')
  data.set('evidence.0.observedAt', '2026-09-17T12:34:56.789Z')
  data.set('evidence.0.validUntil', '2026-09-18T12:34:56.789Z')
  assert.equal(formInstant(data, 'evidence.0.observedAt'), '2026-09-17T12:34:56.789Z')
  const parsed = parseDecisionForm(data)
  assert.equal(parsed.evidence[0].observedAt, '2026-09-17T12:34:56.789Z')
  assert.equal(parsed.evidence[0].snapshotId, '30000000-0000-4000-8000-000000000001')
})
