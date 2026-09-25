import assert from 'node:assert/strict'
import { test } from 'node:test'
import { recipientHash } from './hash'
import { emailOneClickUrl, emailOptOutToken, emailOptOutUrl, verifyEmailOptOutToken } from './opt-out'
import { isSameOriginPost, parseUnsubscribePost, preferencePageRedirect, UnsubscribeRequestError } from './unsubscribe'

// No database, network or email: pure request parsing, tokens and the GET
// routes (which never touch the database). docs/email/SES-RULES.md U2, U4.
const TOKEN = 'A'.repeat(43)
const URL_WITH_TOKEN = `https://serviceghost.ai/api/assessment/unsubscribe?token=${TOKEN}`
const SECRET = { SG_EMAIL_LINK_SECRET: 'synthetic-link-secret-0123456789abcdef', NEXT_PUBLIC_APP_URL: 'https://serviceghost.ai' } as unknown as NodeJS.ProcessEnv

test('RFC 8058 one-click: urlencoded and multipart bodies, token from the URI, scope marketing', async () => {
  const urlencoded = await parseUnsubscribePost(new Request(URL_WITH_TOKEN, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click',
  }))
  assert.deepEqual(urlencoded, { oneClick: true, token: TOKEN, scope: 'marketing' })

  const form = new FormData()
  form.set('List-Unsubscribe', 'One-Click')
  const request = new Request(URL_WITH_TOKEN, { method: 'POST', body: form })
  assert.match(request.headers.get('content-type') || '', /^multipart\/form-data; boundary=/)
  assert.deepEqual(await parseUnsubscribePost(request), { oneClick: true, token: TOKEN, scope: 'marketing' })

  // A one-click body never takes the token or a wider scope from the body.
  const smuggled = await parseUnsubscribePost(new Request(URL_WITH_TOKEN, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `List-Unsubscribe=One-Click&scope=all&token=${'B'.repeat(43)}`,
  }))
  assert.deepEqual(smuggled, { oneClick: true, token: TOKEN, scope: 'marketing' })
})

test('preference-page posts: urlencoded, multipart or JSON, with an explicit scope (default all)', async () => {
  const page = (body: BodyInit, type?: string) => new Request('https://serviceghost.ai/api/assessment/unsubscribe', {
    method: 'POST', headers: type ? { 'Content-Type': type } : {}, body,
  })
  assert.deepEqual(await parseUnsubscribePost(page(JSON.stringify({ token: TOKEN, scope: 'all' }), 'application/json')), { oneClick: false, token: TOKEN, scope: 'all' })
  assert.deepEqual(await parseUnsubscribePost(page(JSON.stringify({ token: TOKEN, scope: 'marketing' }), 'application/json')), { oneClick: false, token: TOKEN, scope: 'marketing' })
  assert.deepEqual(await parseUnsubscribePost(page(`token=${TOKEN}&scope=reminders`, 'application/x-www-form-urlencoded')), { oneClick: false, token: TOKEN, scope: 'marketing' })
  assert.deepEqual(await parseUnsubscribePost(page(JSON.stringify({ token: TOKEN }), 'application/json')), { oneClick: false, token: TOKEN, scope: 'all' }, 'no scope: stop all')
  const form = new FormData()
  form.set('token', TOKEN)
  form.set('scope', 'marketing')
  assert.deepEqual(await parseUnsubscribePost(page(form)), { oneClick: false, token: TOKEN, scope: 'marketing' })
  // "List-Unsubscribe" in JSON is not an RFC 8058 one-click request.
  assert.deepEqual(await parseUnsubscribePost(page(JSON.stringify({ 'List-Unsubscribe': 'One-Click', token: TOKEN }), 'application/json')), { oneClick: false, token: TOKEN, scope: 'all' })
})

test('malformed, oversized and unsupported posts are refused', async () => {
  const refused = async (request: Request, status: number) => {
    await assert.rejects(parseUnsubscribePost(request), (error: unknown) => error instanceof UnsubscribeRequestError && error.status === status)
  }
  await refused(new Request(URL_WITH_TOKEN, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'List-Unsubscribe=One-Click' }), 415)
  await refused(new Request(URL_WITH_TOKEN, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `List-Unsubscribe=One-Click&x=${'y'.repeat(9000)}` }), 413)
  await refused(new Request('https://serviceghost.ai/api/assessment/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click' }), 400)
  await refused(new Request('https://serviceghost.ai/x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: TOKEN, scope: 'everything' }) }), 400)
  await refused(new Request('https://serviceghost.ai/x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '[1]' }), 400)
  await refused(new Request('https://serviceghost.ai/x', { method: 'POST', headers: { 'Content-Type': 'multipart/form-data; boundary=zzz' }, body: 'not multipart' }), 400)
})

test('a GET never unsubscribes: it redirects to the preference page, or refuses a malformed token', async () => {
  const redirect = preferencePageRedirect(new Request(URL_WITH_TOKEN), (token) => `/assessment/unsubscribe/${token}`, /^[A-Za-z0-9_-]{43}$/)
  assert.equal(redirect.status, 303)
  assert.equal(redirect.headers.get('location'), `https://serviceghost.ai/assessment/unsubscribe/${TOKEN}`)
  const bad = preferencePageRedirect(new Request('https://serviceghost.ai/api/assessment/unsubscribe?token=../../evil'), (token) => `/assessment/unsubscribe/${token}`, /^[A-Za-z0-9_-]{43}$/)
  assert.equal(bad.status, 400)
  assert.equal(bad.headers.get('location'), null)
})

test('the page post must be same-origin; a one-click post needs no Origin', () => {
  const post = (origin?: string) => new Request('https://serviceghost.ai/api/email/unsubscribe', { method: 'POST', headers: origin ? { Origin: origin } : {} })
  assert.equal(isSameOriginPost(post('https://serviceghost.ai'), []), true)
  assert.equal(isSameOriginPost(post('https://attacker.example'), ['https://serviceghost.ai']), false)
  assert.equal(isSameOriginPost(post(), ['https://serviceghost.ai']), false)
})

test('brand opt-out tokens name only the recipient hash, are signed, and need the secret', () => {
  const token = emailOptOutToken(' Owner@Example.com ', SECRET)!
  assert.match(token, /^[a-f0-9]{64}\.[A-Za-z0-9_-]{43}$/)
  assert.ok(!token.includes('example.com'))
  assert.equal(verifyEmailOptOutToken(token, SECRET), recipientHash('owner@example.com'))
  const [hash, signature] = token.split('.')
  assert.equal(verifyEmailOptOutToken(`${recipientHash('other@example.com')}.${signature}`, SECRET), null, 'a signature is bound to its hash')
  assert.equal(verifyEmailOptOutToken(`${hash}.${'A'.repeat(43)}`, SECRET), null)
  assert.equal(verifyEmailOptOutToken(token, { ...SECRET, SG_EMAIL_LINK_SECRET: 'another-secret-0123456789abcdefghijk' }), null)
  assert.equal(emailOptOutToken('owner@example.com', {} as NodeJS.ProcessEnv), null, 'no secret, no link')
  assert.equal(emailOptOutToken('owner@example.com', { SG_EMAIL_LINK_SECRET: 'short' } as unknown as NodeJS.ProcessEnv), null)
  assert.equal(emailOptOutUrl('owner@example.com', SECRET), `https://serviceghost.ai/email/unsubscribe/${token}`)
  assert.equal(emailOneClickUrl('owner@example.com', SECRET), `https://serviceghost.ai/api/email/unsubscribe?token=${token}`)
  assert.equal(emailOptOutUrl('owner@example.com', { ...SECRET, NEXT_PUBLIC_APP_URL: 'http://localhost:3000' }), null, 'the guard needs an https opt-out')
})

test('the unsubscribe routes answer a GET without touching the database', async () => {
  process.env.SKIP_ENV_VALIDATION = '1'
  process.env.DATABASE_URL = 'postgres://synthetic@127.0.0.1:1/none'
  const assessment = await import('../../app/api/assessment/unsubscribe/route')
  const brand = await import('../../app/api/email/unsubscribe/route')
  const a = await assessment.GET(new Request(URL_WITH_TOKEN))
  assert.equal(a.status, 303)
  assert.equal(a.headers.get('location'), `https://serviceghost.ai/assessment/unsubscribe/${TOKEN}`)
  const brandToken = emailOptOutToken('owner@example.com', SECRET)!
  const b = await brand.GET(new Request(`https://serviceghost.ai/api/email/unsubscribe?token=${brandToken}`))
  assert.equal(b.status, 303)
  assert.equal(b.headers.get('location'), `https://serviceghost.ai/email/unsubscribe/${brandToken}`)
  // A forged or unsigned brand token is refused before any database work.
  const saved = process.env.SG_EMAIL_LINK_SECRET
  process.env.SG_EMAIL_LINK_SECRET = SECRET.SG_EMAIL_LINK_SECRET
  try {
    const forged = await brand.POST(new Request(`https://serviceghost.ai/api/email/unsubscribe?token=${recipientHash('x@example.com')}.${'A'.repeat(43)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click',
    }))
    assert.equal(forged.status, 400)
    const crossSite = await brand.POST(new Request('https://serviceghost.ai/api/email/unsubscribe', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' }, body: JSON.stringify({ token: brandToken, scope: 'all' }),
    }))
    assert.equal(crossSite.status, 403)
  } finally {
    if (saved === undefined) delete process.env.SG_EMAIL_LINK_SECRET
    else process.env.SG_EMAIL_LINK_SECRET = saved
  }
})
