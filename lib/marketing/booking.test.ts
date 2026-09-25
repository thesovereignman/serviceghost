import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bookingIntent } from './booking'

test('/book defaults to the Launch Call; only ?intent=assessment opens the Growth Assessment (B8)', () => {
  for (const value of [undefined, '', 'job-capture', 'Assessment', 'assessment ', ['assessment', 'x'], ['assessment']]) {
    assert.equal(bookingIntent(value), 'launch-call', JSON.stringify(value))
  }
  assert.equal(bookingIntent('assessment'), 'assessment')
})
