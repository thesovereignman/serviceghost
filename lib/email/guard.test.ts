import assert from 'node:assert/strict'
import { test } from 'node:test'
import { campaignSubject } from './campaigns'
import { emailFooter } from './footer'
import { sendGuardedEmail, type ConsentQuery, type GuardDeps, type GuardedMessage, type GuardStore, type ReservationRefusal, type ReservationRequest, type SendCompletion } from './guard'
import { recipientHash } from './hash'
import { sendEmail, type SesSender } from './ses'
import { generateScorecardConfirmationEmail } from './templates'

// No test here reaches AWS, DNS or a database: the SES client, the MX lookup
// and the store are fakes. Recipients are the SES mailbox simulator (V4).
const SIMULATOR = 'success@simulator.amazonses.com'
const LEAD_ID = '5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11'
const OUTBOX_ID = 'd498aac9-531a-44f3-bae2-0e16e6dbe9be'
const CASE_ID = 'ef89a192-2526-4fb9-9a65-8a2d152897dc'
const ORIGIN = 'https://serviceghost.ai'
const POSTAL = '100 Example Street, Suite 1, Springfield, ST 00000'
const envOf = (vars: Record<string, string> = {}) => vars as unknown as NodeJS.ProcessEnv

function fakeStore(options: { consent?: boolean; country?: string | null; suppressed?: Set<string>; reserve?: ReservationRefusal; fail?: boolean } = {}) {
  const calls = { consent: [] as ConsentQuery[], country: [] as ConsentQuery[], suppressed: [] as { hash: string; ignoreUnsubscribe: boolean; marketing: boolean }[], reserve: [] as ReservationRequest[], complete: [] as [string, SendCompletion][] }
  const store: GuardStore = {
    async hasConsent(query) { if (options.fail) throw new Error('db down'); calls.consent.push(query); return options.consent ?? true },
    async recipientCountry(query) { calls.country.push(query); return options.country === undefined ? 'US' : options.country },
    async isSuppressed(hash, { ignoreUnsubscribe, marketing }) { calls.suppressed.push({ hash, ignoreUnsubscribe, marketing }); return options.suppressed?.has(hash) ?? false },
    async reserve(request) { calls.reserve.push(request); return options.reserve ? { ok: false, reason: options.reserve } : { ok: true, sendId: 'send-1' } },
    async complete(sendId, completion) { calls.complete.push([sendId, completion]) },
  }
  return { store, calls }
}

function fakeSes(result: () => Promise<{ MessageId?: string }> = async () => ({ MessageId: 'synthetic-message-id' })) {
  const sent: NonNullable<Parameters<SesSender['send']>[0]['input']>[] = []
  const client: SesSender = { async send(command) { sent.push(command.input); return result() } }
  return { client, sent }
}

function deps(store: GuardStore, client: SesSender, env = envOf(), mx = true): GuardDeps {
  return { store, env, resolveMx: async () => mx, transport: (message) => sendEmail(message, { client, env }) }
}

function confirmation(overrides: Partial<GuardedMessage> = {}): GuardedMessage {
  const content = generateScorecardConfirmationEmail({ origin: ORIGIN })
  return { campaignId: 'sg-lead-confirmation', to: SIMULATOR, objectId: LEAD_ID, ...content, ...overrides }
}

/** A teaser-shaped commercial message: it carries the Growth Assessment booking CTA. */
function teaser(postalAddress: string | null): GuardedMessage {
  const unsubscribeUrl = `${ORIGIN}/assessment/unsubscribe/token`
  const footer = emailFooter({ origin: ORIGIN, postalAddress, optOutUrl: unsubscribeUrl })
  const booking = 'Book your free 30-minute Growth Assessment: https://api.leadconnectorhq.com/widget/booking/growth'
  return { campaignId: 'sg-business-leak-v1', kind: 'teaser', to: SIMULATOR, objectId: OUTBOX_ID, tags: { case_id: CASE_ID },
    subject: campaignSubject('sg-business-leak-v1', 'teaser'),
    text: `Hello,\n\nView my scorecard: ${ORIGIN}/assessment/result/token\n\n${booking}${footer.text}`,
    html: `<p>Hello,</p><p><a href="${ORIGIN}/assessment/result/token">View my scorecard</a></p><p>${booking}</p>${footer.html}`,
    optOutUrl: unsubscribeUrl }
}

test('a guarded send carries the tenant, config set, verified From, one recipient and tags, and is recorded', async () => {
  const { store, calls } = fakeStore()
  const { client, sent } = fakeSes()
  const result = await sendGuardedEmail(confirmation({ to: ` ${SIMULATOR.toUpperCase()} ` }), deps(store, client))
  assert.deepEqual(result, { ok: true, messageId: 'synthetic-message-id', sendId: 'send-1' })
  const [input] = sent
  assert.equal(input.TenantName, 'service-ghost')
  assert.equal(input.ConfigurationSetName, 'sg-tx')
  assert.equal(input.FromEmailAddress, 'Service Ghost <hello@tx.serviceghostmail.com>')
  assert.deepEqual(input.Destination, { ToAddresses: [SIMULATOR] })
  assert.equal(input.ReplyToAddresses, undefined, 'no Reply-To until SES_REPLY_TO names a mailbox that receives mail')
  assert.deepEqual(Object.fromEntries((input.EmailTags ?? []).map((t) => [t.Name, t.Value])), {
    campaign_id: 'sg-lead-confirmation', brand: 'service-ghost', stream: 'tx', lead_id: LEAD_ID, message_kind: 'scorecard_request', send_id: 'send-1',
  })
  assert.ok(input.Content?.Simple?.Body?.Text?.Data)
  assert.deepEqual(calls.consent, [{ consent: 'lead_form', recipient: SIMULATOR, objectId: LEAD_ID, doubleOptIn: false }])
  assert.deepEqual(calls.suppressed, [{ hash: recipientHash(SIMULATOR), ignoreUnsubscribe: false, marketing: false }], 'tx mail ignores marketing-only opt-outs (R1)')
  assert.equal(calls.reserve[0].recipientHash, recipientHash(SIMULATOR))
  assert.equal(calls.reserve[0].domainCapped, true)
  assert.deepEqual(calls.complete, [['send-1', { status: 'accepted', messageId: 'synthetic-message-id' }]])
})

test('the kill switch refuses before any lookup or SES call', async () => {
  const { store, calls } = fakeStore()
  const { client, sent } = fakeSes()
  const result = await sendGuardedEmail(confirmation(), deps(store, client, envOf({ SES_SENDING_DISABLED: 'true' })))
  assert.deepEqual(result, { ok: false, reason: 'ses_sending_disabled', uncertain: false, retryable: true })
  assert.equal(sent.length + calls.consent.length + calls.reserve.length, 0)
})

test('refusals: no consent, suppressed, role and disposable addresses, no MX, caps', async () => {
  const cases: [string, Parameters<typeof fakeStore>[0], Partial<GuardedMessage>, boolean, string][] = [
    ['no consent', { consent: false }, {}, true, 'no_consent'],
    ['suppressed', { suppressed: new Set([recipientHash(SIMULATOR)]) }, {}, true, 'suppressed'],
    ['role address', {}, { to: 'postmaster@simulator.amazonses.com' }, true, 'recipient_role_address'],
    ['role address, plus form', {}, { to: 'abuse+x@simulator.amazonses.com' }, true, 'recipient_role_address'],
    ['disposable domain', {}, { to: 'someone@mailinator.com' }, true, 'recipient_disposable_domain'],
    ['no MX', {}, {}, false, 'recipient_no_mx'],
    ['brand cap reached', { reserve: 'brand_daily_cap' }, {}, true, 'brand_daily_cap'],
    ['per-recipient limit', { reserve: 'recipient_daily_limit' }, {}, true, 'recipient_daily_limit'],
    ['two recipients', {}, { to: `${SIMULATOR}, bounce@simulator.amazonses.com` }, true, 'invalid_recipient'],
  ]
  for (const [label, storeOptions, overrides, mx, reason] of cases) {
    const { store, calls } = fakeStore(storeOptions)
    const { client, sent } = fakeSes()
    const result = await sendGuardedEmail(confirmation(overrides), deps(store, client, envOf(), mx))
    assert.equal(result.ok ? 'sent' : result.reason, reason, label)
    assert.equal(sent.length, 0, `${label}: SES never called`)
    assert.equal(calls.complete.length, 0, `${label}: nothing recorded as sent`)
  }
  const { store } = fakeStore({ reserve: 'brand_daily_cap' })
  const capped = await sendGuardedEmail(confirmation(), deps(store, fakeSes().client))
  assert.equal(!capped.ok && capped.retryable, true, 'a daily cap clears tomorrow')
})

test('content checks: template subject, Privacy/Terms, no shortened links', async () => {
  const cases: [Partial<GuardedMessage>, string][] = [
    [{ subject: 'Your Business Leak Scorecard is being prepared — example.com' }, 'subject_not_template'],
    [{ text: 'Plain text with no footer' }, 'missing_privacy_terms'],
    [{ html: '<p>No footer links</p>' }, 'missing_privacy_terms'],
    [{ text: `${generateScorecardConfirmationEmail({ origin: ORIGIN }).text}\nhttps://bit.ly/abc` }, 'shortened_link'],
  ]
  for (const [overrides, reason] of cases) {
    const { store, calls } = fakeStore()
    const result = await sendGuardedEmail(confirmation(overrides), deps(store, fakeSes().client))
    assert.equal(result.ok ? 'sent' : result.reason, reason)
    assert.equal(calls.consent.length, 0, 'content is checked before any lookup')
  }
})

test('commercial mail needs the founder postal address and a working opt-out', async () => {
  const assessmentEnv = { SES_REPLY_TO: 'replies@simulator.amazonses.com' }
  // No SG_SENDER_POSTAL_ADDRESS: the teaser (Growth Assessment CTA) is refused.
  let result = await sendGuardedEmail(teaser(null), deps(fakeStore().store, fakeSes().client, envOf(assessmentEnv)))
  assert.equal(result.ok ? 'sent' : result.reason, 'postal_address_missing')
  const env = envOf({ ...assessmentEnv, SG_SENDER_POSTAL_ADDRESS: POSTAL })
  // Configured but missing from the rendered body: still refused.
  result = await sendGuardedEmail(teaser('Somewhere else entirely, 12345'), deps(fakeStore().store, fakeSes().client, env))
  assert.equal(result.ok ? 'sent' : result.reason, 'postal_address_not_in_body')
  result = await sendGuardedEmail({ ...teaser(POSTAL), optOutUrl: undefined }, deps(fakeStore().store, fakeSes().client, env))
  assert.equal(result.ok ? 'sent' : result.reason, 'missing_opt_out')
  const { client, sent } = fakeSes()
  result = await sendGuardedEmail(teaser(POSTAL), deps(fakeStore().store, client, env))
  assert.equal(result.ok, true)
  assert.deepEqual(sent[0].ReplyToAddresses, ['replies@simulator.amazonses.com'])
  const tags = Object.fromEntries((sent[0].EmailTags ?? []).map((t) => [t.Name, t.Value]))
  assert.equal(tags.outbox_id, OUTBOX_ID)
  assert.equal(tags.case_id, CASE_ID)
})

test('assessment mail fails closed without a Reply-To mailbox; the legacy confirmation does not need one', async () => {
  const env = envOf({ SG_SENDER_POSTAL_ADDRESS: POSTAL })
  const result = await sendGuardedEmail(teaser(POSTAL), deps(fakeStore().store, fakeSes().client, env))
  assert.equal(result.ok ? 'sent' : result.reason, 'missing_reply_to')
  const invalid = await sendGuardedEmail(confirmation(), deps(fakeStore().store, fakeSes().client, envOf({ SES_REPLY_TO: 'a@x.com, b@x.com' })))
  assert.equal(invalid.ok ? 'sent' : invalid.reason, 'invalid_reply_to')
})

test('campaign rules: paused news, unguarded Path A and unknown kinds never send through the guard', async () => {
  const cases: [Partial<GuardedMessage>, string][] = [
    [{ campaignId: 'sg-business-leak-reminders-v1', kind: 'reminder_2' }, 'campaign_not_active'],
    [{ campaignId: 'sg-path-a-ready', kind: 'scorecard_ready' }, 'not_guarded_campaign'],
    [{ kind: 'invented' }, 'unknown_message_kind'],
    [{ objectId: 'not an id' }, 'invalid_object_id'],
  ]
  for (const [overrides, reason] of cases) {
    const { client, sent } = fakeSes()
    const result = await sendGuardedEmail(confirmation(overrides), deps(fakeStore().store, client))
    assert.equal(result.ok ? 'sent' : result.reason, reason)
    assert.equal(sent.length, 0)
  }
})

test('staff alerts go only to the allowlist; sign-in links ignore unsubscribes but not bounces', async () => {
  const alert = (to: string): GuardedMessage => ({
    campaignId: 'sg-internal-alerts', kind: 'new_lead', to, objectId: LEAD_ID, subject: 'New assessment lead: Synthetic',
    text: `Lead details${emailFooter({ origin: ORIGIN }).text}`, replyTo: 'lead@simulator.amazonses.com',
  })
  const env = envOf({ LEAD_NOTIFY_EMAIL: 'staff@simulator.amazonses.com' })
  const { client, sent } = fakeSes()
  const { store, calls } = fakeStore()
  assert.equal((await sendGuardedEmail(alert('staff@simulator.amazonses.com'), deps(store, client, env, false))).ok, true, 'no MX lookup for staff')
  assert.equal(sent[0].ConfigurationSetName, 'sg-tx')
  assert.equal(sent[0].FromEmailAddress, 'Service Ghost <hello@tx.serviceghostmail.com>')
  assert.deepEqual(sent[0].ReplyToAddresses, ['lead@simulator.amazonses.com'])
  assert.equal(calls.consent.length, 0, 'staff consent is the allowlist, not a lookup')
  assert.equal(calls.reserve[0].domainCapped, false)
  const outsider = await sendGuardedEmail(alert(SIMULATOR), deps(fakeStore().store, client, env))
  assert.equal(outsider.ok ? 'sent' : outsider.reason, 'no_consent')

  const signIn: GuardedMessage = {
    campaignId: 'sg-platform-auth', kind: 'sign_in', to: SIMULATOR, objectId: 'user_123', subject: campaignSubject('sg-platform-auth', 'sign_in'),
    text: `Link: https://serviceghost.ai/api/platform-auth/verify?token=x${emailFooter({ origin: ORIGIN }).text}`,
  }
  const member = fakeStore()
  assert.equal((await sendGuardedEmail(signIn, deps(member.store, fakeSes().client))).ok, true)
  assert.deepEqual(member.calls.suppressed[0], { hash: recipientHash(SIMULATOR), ignoreUnsubscribe: true, marketing: false })
  assert.equal(member.calls.consent[0].consent, 'platform_member')
})

test('a database failure or an uncertain SES outcome is never reported as sent', async () => {
  const { client, sent } = fakeSes()
  const down = await sendGuardedEmail(confirmation(), deps(fakeStore({ fail: true }).store, client))
  assert.deepEqual(down, { ok: false, reason: 'guard_store_unavailable', uncertain: false, retryable: true })
  assert.equal(sent.length, 0)
  const { store, calls } = fakeStore()
  const lost = fakeSes(async () => { throw Object.assign(new Error('socket hang up'), { name: 'TimeoutError' }) })
  const result = await sendGuardedEmail(confirmation(), deps(store, lost.client))
  assert.deepEqual(result, { ok: false, reason: 'ses_outcome_unknown', uncertain: true, retryable: false })
  assert.deepEqual(calls.complete, [['send-1', { status: 'uncertain', error: 'ses_outcome_unknown' }]])
})

test('C10: commercial mail needs the recipient recorded as being in the US; unknown or elsewhere is refused before SES', async () => {
  for (const country of [null, 'CA', 'other']) {
    const { store, calls } = fakeStore({ country })
    const { client, sent } = fakeSes()
    const result = await sendGuardedEmail(teaser(POSTAL), deps(store, client, envOf({ SG_SENDER_POSTAL_ADDRESS: POSTAL, SES_REPLY_TO: 'replies@simulator.amazonses.com' })))
    assert.equal(result.ok ? 'sent' : result.reason, 'recipient_country_not_us', String(country))
    assert.equal(sent.length, 0)
    assert.equal(calls.reserve.length, 0, 'refused before a send is reserved')
    assert.deepEqual(calls.country.map((q) => [q.consent, q.objectId]), [['assessment_case', OUTBOX_ID]])
  }
  // The same scorecard without its CTA is not commercial: no country needed.
  const { store, calls } = fakeStore({ country: null })
  const { client, sent } = fakeSes()
  const basic = { ...teaser(null), kind: 'teaser_basic', text: `Hello,\n\nView my scorecard: ${ORIGIN}/assessment/result/token${emailFooter({ origin: ORIGIN }).text}`, html: undefined, optOutUrl: undefined }
  const result = await sendGuardedEmail(basic, deps(store, client, envOf({ SES_REPLY_TO: 'replies@simulator.amazonses.com' })))
  assert.equal(result.ok, true)
  assert.equal(sent.length, 1)
  assert.equal(calls.country.length, 0)
})

test('production without SG_EMAIL_HASH_SECRET refuses every send before the store or SES (fail closed)', async () => {
  const { store, calls } = fakeStore()
  const { client, sent } = fakeSes()
  const result = await sendGuardedEmail(confirmation(), deps(store, client, envOf({ NODE_ENV: 'production' })))
  assert.deepEqual(result, { ok: false, reason: 'email_hash_unavailable', uncertain: false, retryable: false })
  assert.equal(sent.length, 0)
  assert.deepEqual([calls.consent.length, calls.suppressed.length, calls.reserve.length], [0, 0, 0])
  const configured = await sendGuardedEmail(confirmation(), deps(store, client, envOf({ NODE_ENV: 'production', SG_EMAIL_HASH_SECRET: 'synthetic-email-hash-secret-0123456789' })))
  assert.equal(configured.ok, true)
  assert.notEqual(calls.reserve[0].recipientHash, recipientHash(SIMULATOR), 'the production secret, not the development key')
})
