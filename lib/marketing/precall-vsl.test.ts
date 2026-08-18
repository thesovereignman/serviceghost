import assert from 'node:assert/strict'
import { parsePrecallEmbed } from './precall-vsl'

assert.deepEqual(parsePrecallEmbed(''), { kind: 'none' })
assert.deepEqual(parsePrecallEmbed('https://youtu.be/abc123XYZ89'), {
  kind: 'youtube',
  id: 'abc123XYZ89',
})
assert.deepEqual(parsePrecallEmbed('https://www.youtube.com/watch?v=abc123XYZ89'), {
  kind: 'youtube',
  id: 'abc123XYZ89',
})
assert.deepEqual(parsePrecallEmbed('https://www.youtube.com/embed/abc123XYZ89'), {
  kind: 'youtube',
  id: 'abc123XYZ89',
})
assert.deepEqual(parsePrecallEmbed('https://vimeo.com/123456789'), {
  kind: 'vimeo',
  id: '123456789',
})
assert.equal(parsePrecallEmbed('https://cdn.example.com/letter.mp4').kind, 'file')

console.log('precall-vsl parser ok')
