import assert from 'node:assert/strict'
import test from 'node:test'
import { randomBytes } from 'node:crypto'
import { openCustomerToken, sealCustomerToken } from './credential-vault'

const scope = { tenantId: '11111111-1111-4111-8111-111111111111', provider: 'ghl' as const, locationId: 'synthetic-location' }
const keys = { activeKeyId: 'test-key', keys: { 'test-key': randomBytes(32).toString('base64') } }

test('vault uses randomized authenticated ciphertext and roundtrips exact tokens', () => {
  const token = 'synthetic-token-never-sent'
  const first = sealCustomerToken(token, scope, keys)
  const second = sealCustomerToken(token, scope, keys)
  assert.notEqual(first, second)
  assert.ok(!first.includes(token))
  assert.equal(openCustomerToken(first, scope, keys), token)
})

test('ciphertext cannot be moved to another tenant or location', () => {
  const encrypted = sealCustomerToken('synthetic', scope, keys)
  assert.throws(() => openCustomerToken(encrypted, { ...scope, tenantId: '22222222-2222-4222-8222-222222222222' }, keys), /could not be authenticated/)
  assert.throws(() => openCustomerToken(encrypted, { ...scope, locationId: 'other' }, keys), /could not be authenticated/)
  const tampered = JSON.parse(encrypted)
  tampered.ciphertext = Buffer.from('tampered').toString('base64')
  assert.throws(() => openCustomerToken(JSON.stringify(tampered), scope, keys), /could not be authenticated/)
})

test('key rotation reads retained keys and fails closed after a key is removed', () => {
  const old = sealCustomerToken('synthetic', scope, keys)
  const rotated = { activeKeyId: 'next', keys: { ...keys.keys, next: randomBytes(32).toString('base64') } }
  assert.equal(openCustomerToken(old, scope, rotated), 'synthetic')
  const fresh = sealCustomerToken('synthetic', scope, rotated)
  assert.equal(JSON.parse(fresh).keyId, 'next')
  assert.throws(() => openCustomerToken(old, scope, { activeKeyId: 'next', keys: { next: rotated.keys.next } }))
  assert.throws(() => sealCustomerToken('synthetic', scope, { activeKeyId: 'missing', keys: {} }))
})
