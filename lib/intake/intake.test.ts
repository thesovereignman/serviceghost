import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkIntakeEmail, intakeEmailProblem } from './address'
import { hashIpKey, intakeIpHash, ipRateKey, trustedClientIp } from './client-ip'
import { registrableDomain } from './registrable-domain'

// P7 and P19 at intake (docs/email/SES-RULES.md). No DNS, database or
// network: the MX lookup is a fake.
const envOf = (vars: Record<string, string> = {}) => vars as unknown as NodeJS.ProcessEnv

test('address checks at collection: syntax, role addresses, disposable domains', () => {
  assert.equal(intakeEmailProblem('Owner@Example.com'), null)
  for (const bad of ['', 'owner', 'owner@', '@example.com', 'a@b@example.com', 'owner@example', 'Owner <owner@example.com>', 'a@example.com, b@example.com', 42]) {
    assert.equal(intakeEmailProblem(bad), 'syntax', String(bad))
  }
  for (const role of ['postmaster', 'abuse', 'noc', 'hostmaster', 'webmaster', 'security', 'abuse+tag']) {
    assert.equal(intakeEmailProblem(`${role}@example.com`), 'role', role)
  }
  assert.equal(intakeEmailProblem('info@example.com'), null, 'info@ is a real owner inbox for many small businesses')
  assert.equal(intakeEmailProblem('someone@mailinator.com'), 'disposable')
  assert.equal(intakeEmailProblem('someone@sub.yopmail.com'), 'disposable')
})

test('MX at collection: none is refused, a failed lookup is review (never accept)', async () => {
  const looked: string[] = []
  const yes = async (domain: string) => { looked.push(domain); return true }
  assert.deepEqual(await checkIntakeEmail(' Owner@Example.com ', { resolveMx: yes }), { ok: true, email: 'owner@example.com', mx: 'verified' })
  assert.deepEqual(looked, ['example.com'])
  const none = await checkIntakeEmail('owner@example.com', { resolveMx: async () => false })
  assert.equal(none.ok ? 'accepted' : none.problem, 'no_mx')
  const timeout = await checkIntakeEmail('owner@example.com', { resolveMx: async () => { throw Object.assign(new Error('timeout'), { code: 'ETIMEOUT' }) } })
  assert.deepEqual(timeout, { ok: true, email: 'owner@example.com', mx: 'unverified' })
  let called = false
  const role = await checkIntakeEmail('postmaster@example.com', { resolveMx: async () => { called = true; return true } })
  assert.equal(role.ok ? 'accepted' : role.problem, 'role')
  assert.equal(called, false, 'no DNS lookup for an address refused on sight')
})

test('registrable domains key the per-domain cap', () => {
  assert.equal(registrableDomain('example.com'), 'example.com')
  assert.equal(registrableDomain('mail.example.com'), 'example.com')
  assert.equal(registrableDomain('a.b.example.co.uk'), 'example.co.uk')
  assert.equal(registrableDomain('shop.example.com.au'), 'example.com.au')
  assert.equal(registrableDomain('Example.COM.'), 'example.com')
})

test('the client IP is trusted only from Vercel\'s own headers, and IPv6 is keyed by its /64', () => {
  const headers = (values: Record<string, string>) => new Headers(values)
  const vercel = envOf({ VERCEL: '1' })
  assert.equal(trustedClientIp(headers({ 'x-real-ip': '203.0.113.7' }), vercel), '203.0.113.7')
  assert.equal(trustedClientIp(headers({ 'x-forwarded-for': '203.0.113.8, 10.0.0.1' }), vercel), '203.0.113.8')
  assert.equal(trustedClientIp(headers({ 'x-real-ip': '203.0.113.7' }), envOf()), null, 'off Vercel the headers are client-controlled')
  assert.equal(trustedClientIp(headers({ 'x-real-ip': 'not-an-ip' }), vercel), null)
  assert.equal(trustedClientIp(headers({}), vercel), null)
  assert.equal(ipRateKey('2001:db8:abcd:12::1'), '2001:0db8:abcd:0012::/64')
  assert.equal(ipRateKey('2001:db8:abcd:12:ffff:ffff:ffff:ffff'), '2001:0db8:abcd:0012::/64', 'one /64, one key')
  assert.equal(ipRateKey('::ffff:198.51.100.4'), '198.51.100.4', 'IPv4-mapped IPv6 is IPv4')
  assert.equal(ipRateKey('::1'), '0000:0000:0000:0000::/64')
})

test('the stored IP value is a keyed hash, never the IP', () => {
  const now = new Date('2026-09-25T12:00:00Z')
  const secret = envOf({ SG_INTAKE_HASH_SECRET: 'synthetic-intake-secret-0123456789abcdef' })
  const keyed = hashIpKey('203.0.113.7', secret, now)!
  assert.match(keyed, /^[a-f0-9]{64}$/)
  assert.equal(hashIpKey('203.0.113.7', secret, new Date('2026-09-26T12:00:00Z')), keyed, 'with the secret, stable across days')
  assert.notEqual(hashIpKey('203.0.113.7', envOf({ SG_INTAKE_HASH_SECRET: 'another-intake-secret-0123456789abcdef' }), now), keyed)
  const salted = hashIpKey('203.0.113.7', envOf(), now)
  assert.notEqual(salted, keyed)
  assert.notEqual(hashIpKey('203.0.113.7', envOf(), new Date('2026-09-26T12:00:00Z')), salted, 'without it, salted per UTC day')
  assert.equal(intakeIpHash(new Headers({ 'x-real-ip': '203.0.113.7' }), envOf({ VERCEL: '1', SG_INTAKE_HASH_SECRET: 'synthetic-intake-secret-0123456789abcdef' }), now), keyed)
  assert.equal(intakeIpHash(new Headers({ 'x-real-ip': '203.0.113.7' }), envOf(), now), null)
  // The email hash secret keys the IP hash when no intake-specific secret is set.
  const emailKeyed = hashIpKey('203.0.113.7', envOf({ SG_EMAIL_HASH_SECRET: 'synthetic-email-hash-secret-0123456789' }), now)
  assert.match(emailKeyed ?? '', /^[a-f0-9]{64}$/)
  assert.equal(hashIpKey('203.0.113.7', envOf({ SG_EMAIL_HASH_SECRET: 'synthetic-email-hash-secret-0123456789' }), new Date('2026-09-26T12:00:00Z')), emailKeyed)
  // Production never stores an unkeyed (reversible) IP hash: no secret, no IP hash, no per-IP cap.
  assert.equal(hashIpKey('203.0.113.7', envOf({ NODE_ENV: 'production' }), now), null)
  assert.equal(intakeIpHash(new Headers({ 'x-real-ip': '203.0.113.7' }), envOf({ VERCEL: '1', NODE_ENV: 'production' }), now), null)
})

test('recipient and domain hashes are keyed: production refuses to hash without SG_EMAIL_HASH_SECRET', async () => {
  const { recipientHash, recipientDomainHash, keyedHash } = await import('@/lib/email/hash')
  const production = envOf({ NODE_ENV: 'production' })
  assert.throws(() => recipientHash('owner@example.com', production), { name: 'EmailHashUnavailableError' })
  assert.throws(() => recipientHash('owner@example.com', envOf({ NODE_ENV: 'production', SG_EMAIL_HASH_SECRET: 'too-short' })), { name: 'EmailHashUnavailableError' })
  const a = envOf({ NODE_ENV: 'production', SG_EMAIL_HASH_SECRET: 'synthetic-email-hash-secret-a-0123456789' })
  const b = envOf({ NODE_ENV: 'production', SG_EMAIL_HASH_SECRET: 'synthetic-email-hash-secret-b-0123456789' })
  assert.match(recipientHash(' Owner@Example.com ', a), /^[a-f0-9]{64}$/)
  assert.equal(recipientHash(' Owner@Example.com ', a), recipientHash('owner@example.com', a), 'normalized first')
  assert.notEqual(recipientHash('owner@example.com', a), recipientHash('owner@example.com', b), 'the secret changes every hash')
  const { createHash } = await import('node:crypto')
  assert.notEqual(recipientHash('owner@example.com', a), createHash('sha256').update('sg-email-recipient:v1:owner@example.com').digest('hex'), 'not the old unkeyed hash')
  assert.notEqual(recipientDomainHash('owner@example.com', a), keyedHash('sg-email-recipient:v1', 'example.com', a), 'labels separate recipients and domains')
})
