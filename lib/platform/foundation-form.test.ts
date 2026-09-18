import test from 'node:test'
import assert from 'node:assert/strict'
import { foundationMeasures, foundationSections } from './foundation-fields'
import { parseFoundationForm } from './foundation-form'

function form() {
  const data = new FormData()
  for (const section of foundationSections) for (const [key] of section.fields) data.set(`${section.key}.${key}`, 'Synthetic reported context')
  for (const [path, , unit] of foundationMeasures) {
    data.set(`${path}.unit`, unit || 'calls/week')
    data.set(`${path}.basis`, 'unknown')
    data.set(`${path}.source`, 'Not connected')
    data.set(`${path}.limitations`, 'Needs measurement')
  }
  data.set('economics.currency', 'USD'); data.set('capacity.constraints', 'Limited team')
  data.set('goal.metric', 'Qualified calls'); data.set('goal.target', '5'); data.set('goal.direction', 'increase')
  data.set('goal.dueAt', '2030-01-01T12:30'); data.set('goal.whyItMatters', 'Validate demand'); data.set('nonNegotiables', 'Owner approves spend')
  return data
}

test('onboarding parser preserves blank metrics as unknown and explicitly interprets UTC', () => {
  const parsed = parseFoundationForm(form())
  assert.equal(parsed.goal.baseline.value, null)
  assert.equal(parsed.goal.baseline.observedAt, null)
  assert.equal(parsed.goal.dueAt, '2030-01-01T12:30:00Z')
})

test('onboarding parser preserves measured zero and rejects missing target', () => {
  const data = form()
  data.set('goal.baseline.value', '0'); data.set('goal.baseline.basis', 'measured'); data.set('goal.baseline.observedAt', '2029-01-01T00:00')
  assert.equal(parseFoundationForm(data).goal.baseline.value, 0)
  data.delete('goal.target')
  assert.throws(() => parseFoundationForm(data))
})
