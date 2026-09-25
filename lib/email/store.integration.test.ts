import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import postgres from 'postgres'
import { applyMigrations } from '../../db/migrate-guard'

// Explicit disposable Unix-socket opt-in. Never load .env or a deployed DB URL.
// No email is sent: the SES client and the MX lookup are fakes.
const socket = process.env.SG_TEST_PG_SOCKET
const PORT = 55439

test('email guard store on disposable PostgreSQL', { skip: !socket }, async (suite) => {
  assert.match(socket!, /^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/)
  const databaseName = `sg_email_test_${randomUUID().replaceAll('-', '')}`
  const admin = postgres({ host: socket, port: PORT, database: 'postgres', max: 1, onnotice: () => {} })
  await admin`create database ${admin(databaseName)}`
  await admin.end()
  const db = postgres({ host: socket, port: PORT, database: databaseName, max: 2, onnotice: () => {} })
  let closeApp: (() => Promise<void>) | undefined
  try {
    await applyMigrations(db)
    process.env.DATABASE_URL = `postgres:///${databaseName}`
    process.env.PGHOST = socket
    process.env.PGPORT = String(PORT)
    delete process.env.DATABASE_URL_POOLED
    const store = await import('./store')
    const { sendGuardedEmail } = await import('./guard')
    const { CAMPAIGNS } = await import('./campaigns')
    const { recipientHash, recipientDomainHash } = await import('./hash')
    const { generateScorecardConfirmationEmail } = await import('./templates')
    const { sendEmail } = await import('./ses')
    const { platformDb, emailDb } = await import('@/lib/platform/database')
    closeApp = async () => { await platformDb().$client.end(); await emailDb().$client.end() }
    const reset = () => db`delete from email_sends`
    const request = (campaignId: keyof typeof CAMPAIGNS, recipient: string, objectId = randomUUID()) => ({
      campaign: CAMPAIGNS[campaignId], kind: Object.keys(CAMPAIGNS[campaignId].kinds)[0], objectId,
      recipientHash: recipientHash(recipient), domainHash: recipientDomainHash(recipient), domainCapped: true,
    })

    await suite.test('the brand cap of 50 per UTC day is atomic across concurrent sends (V1)', async () => {
      await reset()
      // Path A has no budget of its own, so only the brand cap limits it here.
      const results = await Promise.all(Array.from({ length: 60 }, (_, i) =>
        store.reserve({ ...request('sg-path-a-ready', `owner${i}@simulator.amazonses.com`), domainCapped: false })))
      assert.equal(results.filter((r) => r.ok).length, 50)
      assert.ok(results.filter((r) => !r.ok).every((r) => !r.ok && r.reason === 'brand_daily_cap'))
      const [{ n }] = await db`select count(*)::int as n from email_sends where status = 'reserved'`
      assert.equal(n, 50)
    })

    await suite.test('campaign budget, per-recipient, per-object and per-domain limits', async () => {
      await reset()
      const lead = randomUUID()
      assert.equal((await store.reserve(request('sg-lead-confirmation', 'a@one.example', lead))).ok, true)
      assert.deepEqual(await store.reserve(request('sg-lead-confirmation', 'b@one.example', lead)), { ok: false, reason: 'object_cooldown' })
      assert.deepEqual(await store.reserve(request('sg-lead-confirmation', 'a@one.example')), { ok: false, reason: 'recipient_daily_limit' })
      // A failed send does not use up the per-recipient allowance.
      await db`update email_sends set status = 'failed'`
      assert.equal((await store.reserve(request('sg-lead-confirmation', 'a@one.example'))).ok, true)
      await reset()
      for (let i = 0; i < 10; i++) assert.equal((await store.reserve(request('sg-path-a-ready', `user${i}@two.example`))).ok, true)
      assert.deepEqual(await store.reserve(request('sg-path-a-ready', 'user10@two.example')), { ok: false, reason: 'recipient_domain_daily_cap' })
      assert.equal((await store.reserve({ ...request('sg-path-a-ready', 'user10@two.example'), domainCapped: false })).ok, true, 'shared mailbox domains are exempt')
      await reset()
      for (let i = 0; i < 20; i++) assert.equal((await store.reserve({ ...request('sg-lead-confirmation', `p${i}@three${i}.example`), domainCapped: false })).ok, true)
      assert.deepEqual(await store.reserve(request('sg-lead-confirmation', 'p20@three20.example')), { ok: false, reason: 'campaign_daily_budget' })
      await reset()
      const prospect = randomUUID()
      assert.equal((await store.reserve({ ...request('sg-path-a-ready', 'owner@four.example', prospect), domainCapped: false })).ok, true)
      assert.deepEqual(await store.reserve({ ...request('sg-path-a-ready', 'owner@four.example', prospect), domainCapped: false }), { ok: false, reason: 'object_cooldown' }, 'Path A: one send per prospect per 24 hours')
    })

    await suite.test('public input cannot use up the brand cap: staff alerts stop at 15, sign-in links are exempt', async () => {
      await reset()
      // A flood of form submissions: one staff alert per new lead.
      const alerts = []
      for (let i = 0; i < 20; i++) alerts.push(await store.reserve({ ...request('sg-internal-alerts', 'staff@simulator.amazonses.com'), domainCapped: false }))
      assert.equal(alerts.filter((r) => r.ok).length, 15)
      assert.ok(alerts.slice(15).every((r) => !r.ok && r.reason === 'campaign_daily_budget'), 'alerts over 15 go to the K3-a fallback')
      // Sign-in requests for many members, all on one domain: no brand, domain or daily limit.
      for (let i = 0; i < 60; i++) assert.equal((await store.reserve(request('sg-platform-auth', `member${i}@six.example`))).ok, true, `sign-in ${i}`)
      assert.equal((await store.reserve(request('sg-lead-confirmation', 'owner@six.example'))).ok, true, 'a customer confirmation still reserves')
      const [{ n }] = await db`select count(*)::int as n from email_sends where campaign_id <> 'sg-platform-auth'`
      assert.equal(n, 16)
    })

    await suite.test('sign-in links: one per member per minute, never a daily lockout', async () => {
      await reset()
      const member = 'member@seven.example'
      assert.equal((await store.reserve(request('sg-platform-auth', member))).ok, true)
      assert.deepEqual(await store.reserve(request('sg-platform-auth', member)), { ok: false, reason: 'recipient_cooldown' })
      for (let i = 0; i < 30; i++) {
        await db`update email_sends set sent_at = sent_at - interval '2 minutes' where campaign_id = 'sg-platform-auth'`
        assert.equal((await store.reserve(request('sg-platform-auth', member))).ok, true, `link ${i + 2} after the cooldown`)
      }
    })

    await suite.test('complete records the MessageId against the reserved row; addresses are never stored', async () => {
      await reset()
      const reserved = await store.reserve(request('sg-lead-confirmation', 'owner@five.example'))
      assert.ok(reserved.ok)
      await store.complete(reserved.sendId, { status: 'accepted', messageId: 'synthetic-message' })
      const [row] = await db`select * from email_sends where id = ${reserved.sendId}`
      assert.deepEqual([row.status, row.message_id, row.recipient_hash], ['accepted', 'synthetic-message', recipientHash('owner@five.example')])
      assert.ok(row.accepted_at)
      assert.doesNotMatch(JSON.stringify(row), /five\.example/)
      await assert.rejects(db`update email_sends set status = 'accepted', message_id = null where id = ${reserved.sendId}`, { code: '23514' })
    })

    await suite.test('consent: the recipient\'s own fresh lead, own case, or active membership', async () => {
      const [lead] = await db`insert into leads (name, email, source) values ('Synthetic', 'Owner@Six.example', 'assessment') returning id`
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: lead.id, doubleOptIn: false }), false,
        'no consent evidence (P4): no intake attempt linked to the lead')
      await db`insert into intake_attempts (surface, outcome, recipient_hash, recipient_domain_hash, object_id)
        values ('legacy_form', 'accepted', ${recipientHash('owner@six.example')}, 'synthetic-domain-hash', ${lead.id})`
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: lead.id, doubleOptIn: false }), false,
        'the evidence must name the request wording version')
      await db`update intake_attempts set wording_version = 'legacy-assessment-form-v1' where object_id = ${lead.id}`
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: lead.id, doubleOptIn: false }), true)
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'someone@six.example', objectId: lead.id, doubleOptIn: false }), false)
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: randomUUID(), doubleOptIn: false }), false)
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: 'not-a-uuid', doubleOptIn: false }), false)
      await db`update leads set created_at = now() - interval '2 days' where id = ${lead.id}`
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: lead.id, doubleOptIn: false }), false, 'a stale lead is no request for new mail')
      const [contact] = await db`insert into leads (name, email, source) values ('Synthetic', 'owner@six.example', 'contact') returning id`
      assert.equal(await store.hasConsent({ consent: 'lead_form', recipient: 'owner@six.example', objectId: contact.id, doubleOptIn: false }), false)

      const caseId = randomUUID()
      const [caseLead] = await db`insert into leads (name, email, source) values ('Synthetic', 'owner@seven.example', 'assessment') returning id`
      await db`insert into assessment_cases (id, request_key, lead_id, email, name, website_url, result_token_hash, preview_token_hash, consent_token_hash, unsubscribe_token_hash, token_expires_at)
        values (${caseId}, ${randomUUID()}, ${caseLead.id}, 'owner@seven.example', 'Synthetic', 'https://seven.example', ${randomUUID()}, ${randomUUID()}, ${randomUUID()}, ${randomUUID()}, now() + interval '1 day')`
      const [outbox] = await db`insert into assessment_outbox (case_id, kind) values (${caseId}, 'teaser') returning id`
      assert.equal(await store.hasConsent({ consent: 'assessment_case', recipient: 'owner@seven.example', objectId: outbox.id, doubleOptIn: false }), true)
      assert.equal(await store.hasConsent({ consent: 'assessment_case', recipient: 'owner@seven.example', objectId: outbox.id, doubleOptIn: true }), false, 'news needs the confirmed double opt-in')
      await db`update assessment_cases set reminder_requested = true, reminder_confirmed_at = now() where id = ${caseId}`
      assert.equal(await store.hasConsent({ consent: 'assessment_case', recipient: 'owner@seven.example', objectId: outbox.id, doubleOptIn: true }), true)
      assert.equal(await store.hasConsent({ consent: 'assessment_case', recipient: 'other@seven.example', objectId: outbox.id, doubleOptIn: false }), false)
      // C10: the country comes from the recipient's own case, and nothing else records one.
      const countryOf = (consent: 'assessment_case' | 'lead_form', recipient: string, objectId: string) => store.recipientCountry({ consent, recipient, objectId, doubleOptIn: false })
      assert.equal(await countryOf('assessment_case', 'owner@seven.example', outbox.id), null, 'unknown')
      await db`update assessment_cases set country = 'US' where id = ${caseId}`
      assert.equal(await countryOf('assessment_case', 'owner@seven.example', outbox.id), 'US')
      assert.equal(await countryOf('assessment_case', 'other@seven.example', outbox.id), null, 'another recipient learns nothing')
      assert.equal(await countryOf('lead_form', 'owner@six.example', lead.id), null, 'the legacy forms record no country')

      const [tenant] = await db`insert into tenants (slug, name) values (${`t${randomUUID().slice(0, 8)}`}, 'Synthetic') returning id`
      await db`insert into platform_users (id, name, email) values ('user_1', 'Member', 'member@eight.example')`
      await db`insert into tenant_memberships (tenant_id, user_id, role) values (${tenant.id}, 'user_1', 'member')`
      assert.equal(await store.hasConsent({ consent: 'platform_member', recipient: 'member@eight.example', objectId: 'user_1', doubleOptIn: false }), true)
      await db`update tenant_memberships set revoked_at = now() where user_id = 'user_1'`
      assert.equal(await store.hasConsent({ consent: 'platform_member', recipient: 'member@eight.example', objectId: 'user_1', doubleOptIn: false }), false)
    })

    await suite.test('SES bounces and complaints suppress brand-wide; unsubscribes do not block sign-in links', async () => {
      await reset()
      const reserved = await store.reserve(request('sg-lead-confirmation', 'owner@nine.example'))
      assert.ok(reserved.ok)
      await store.complete(reserved.sendId, { status: 'accepted', messageId: 'bounced-message' })
      // No recipient list in the event: the send log supplies the hash.
      assert.deepEqual(await store.recordSesEmailEvent({ type: 'bounce', messageId: 'bounced-message', campaignId: 'sg-lead-confirmation', occurredAt: new Date().toISOString(), recipientHashes: [] }), { suppressed: 1 })
      assert.deepEqual(await store.recordSesEmailEvent({ type: 'bounce', messageId: 'bounced-message', campaignId: 'sg-lead-confirmation', occurredAt: new Date().toISOString(), recipientHashes: [] }), { suppressed: 1 }, 'replay is idempotent')
      const [send] = await db`select last_event from email_sends where id = ${reserved.sendId}`
      assert.equal(send.last_event, 'bounce')
      const hash = recipientHash('owner@nine.example')
      assert.equal((await db`select count(*)::int as n from email_suppressions where recipient_hash = ${hash}`)[0].n, 1)
      assert.equal(await store.isSuppressed(hash, { ignoreUnsubscribe: true, marketing: false }), true, 'a bounce blocks every campaign')
      const complainer = recipientHash('complainer@ten.example')
      await store.recordSesEmailEvent({ type: 'complaint', messageId: 'unknown-message', campaignId: 'smoke-service-ghost', occurredAt: new Date().toISOString(), recipientHashes: [complainer] })
      assert.equal(await store.isSuppressed(complainer, { ignoreUnsubscribe: false, marketing: false }), true)
      const unsubscribed = recipientHash('member@eleven.example')
      await store.insertSuppression(platformDb(), { recipientHash: unsubscribed, reason: 'unsubscribe', source: 'unsubscribe_link' })
      assert.equal(await store.isSuppressed(unsubscribed, { ignoreUnsubscribe: false, marketing: false }), true)
      assert.equal(await store.isSuppressed(unsubscribed, { ignoreUnsubscribe: true, marketing: false }), false)
    })

    await suite.test('unsubscribe scopes: marketing-only blocks news only; stop-all blocks all but sign-in; bounces block everything', async () => {
      const marketing = recipientHash('marketing@twelve.example')
      await store.insertMarketingOptOut(platformDb(), { recipientHash: marketing, source: 'one_click' })
      await store.insertMarketingOptOut(platformDb(), { recipientHash: marketing, source: 'unsubscribe_link' })
      assert.equal((await db`select count(*)::int as n from email_marketing_opt_outs where recipient_hash = ${marketing}`)[0].n, 1, 'idempotent')
      assert.equal(await store.isSuppressed(marketing, { ignoreUnsubscribe: false, marketing: false }), false, 'the scorecard, plan and confirmation still go (R1)')
      assert.equal(await store.isSuppressed(marketing, { ignoreUnsubscribe: false, marketing: true }), true, 'reminders and other news mail do not')
      const all = recipientHash('all@twelve.example')
      await store.recordUnsubscribe(all, 'all', 'unsubscribe_link')
      assert.equal(await store.isSuppressed(all, { ignoreUnsubscribe: false, marketing: false }), true)
      assert.equal(await store.isSuppressed(all, { ignoreUnsubscribe: false, marketing: true }), true)
      assert.equal(await store.isSuppressed(all, { ignoreUnsubscribe: true, marketing: false }), false, 'a sign-in link the member asks for')
      const bounced = recipientHash('bounced@twelve.example')
      await store.insertSuppression(platformDb(), { recipientHash: bounced, reason: 'bounce', source: 'ses_event' })
      for (const options of [{ ignoreUnsubscribe: true, marketing: false }, { ignoreUnsubscribe: false, marketing: true }]) assert.equal(await store.isSuppressed(bounced, options), true)
    })

    await suite.test('the brand unsubscribe route: one-click (multipart) stops marketing, the page post stops all, a GET nothing', async () => {
      process.env.SG_EMAIL_LINK_SECRET = `synthetic-link-secret-${randomUUID()}`
      process.env.NEXT_PUBLIC_APP_URL = 'https://serviceghost.ai'
      const { emailOptOutToken } = await import('./opt-out')
      const route = await import('@/app/api/email/unsubscribe/route')
      const address = 'owner@thirteen.example'
      const token = emailOptOutToken(address)!
      const hash = recipientHash(address)
      const rows = async () => ({
        marketing: (await db`select source from email_marketing_opt_outs where recipient_hash = ${hash}`).map((r) => r.source),
        all: (await db`select reason from email_suppressions where recipient_hash = ${hash}`).map((r) => r.reason),
      })
      const get = await route.GET(new Request(`https://serviceghost.ai/api/email/unsubscribe?token=${token}`))
      assert.equal(get.status, 303)
      assert.deepEqual(await rows(), { marketing: [], all: [] })
      const form = new FormData()
      form.set('List-Unsubscribe', 'One-Click')
      const oneClick = await route.POST(new Request(`https://serviceghost.ai/api/email/unsubscribe?token=${token}`, { method: 'POST', body: form }))
      assert.equal(oneClick.status, 200)
      assert.deepEqual(await rows(), { marketing: ['one_click'], all: [] })
      const page = await route.POST(new Request('https://serviceghost.ai/api/email/unsubscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://serviceghost.ai' }, body: `token=${token}&scope=all`,
      }))
      assert.equal(page.status, 200)
      assert.deepEqual(await rows(), { marketing: ['one_click'], all: ['unsubscribe'] })
      assert.doesNotMatch(JSON.stringify(await db`select * from email_marketing_opt_outs`), /thirteen\.example/)
    })

    await suite.test('end to end: a guarded send is refused for a suppressed lead and recorded for a fresh one', async () => {
      await reset()
      const content = generateScorecardConfirmationEmail({ origin: 'https://serviceghost.ai' })
      const sent: string[] = []
      const env = {} as NodeJS.ProcessEnv
      const deps = { env, resolveMx: async () => true, transport: (message: Parameters<typeof sendEmail>[0]) => sendEmail(message, { env, client: { async send() { sent.push('x'); return { MessageId: `synthetic-${sent.length}` } } } }) }
      // The legacy form's consent evidence (P4), as lib/intake/legacy-capture.ts records it.
      const evidence = (leadId: string, email: string) => db`insert into intake_attempts (surface, outcome, recipient_hash, recipient_domain_hash, object_id, wording_version)
        values ('legacy_form', 'accepted', ${recipientHash(email)}, 'synthetic-domain-hash', ${leadId}, 'legacy-assessment-form-v1')`
      const [fresh] = await db`insert into leads (name, email, source) values ('Synthetic', 'success@simulator.amazonses.com', 'assessment') returning id`
      await evidence(fresh.id, 'success@simulator.amazonses.com')
      const ok = await sendGuardedEmail({ campaignId: 'sg-lead-confirmation', to: 'success@simulator.amazonses.com', objectId: fresh.id, ...content }, deps)
      assert.equal(ok.ok, true)
      const [row] = await db`select campaign_id, stream, object_id, status, message_id from email_sends`
      assert.deepEqual({ ...row }, { campaign_id: 'sg-lead-confirmation', stream: 'tx', object_id: fresh.id, status: 'accepted', message_id: 'synthetic-1' })
      await store.insertSuppression(platformDb(), { recipientHash: recipientHash('bounce@simulator.amazonses.com'), reason: 'bounce', source: 'ses_event' })
      const [bounced] = await db`insert into leads (name, email, source) values ('Synthetic', 'bounce@simulator.amazonses.com', 'assessment') returning id`
      await evidence(bounced.id, 'bounce@simulator.amazonses.com')
      const refused = await sendGuardedEmail({ campaignId: 'sg-lead-confirmation', to: 'bounce@simulator.amazonses.com', objectId: bounced.id, ...content }, deps)
      assert.equal(refused.ok ? 'sent' : refused.reason, 'suppressed')
      assert.equal(sent.length, 1)
    })
  } finally {
    if (closeApp) await closeApp()
    await db.end()
    const cleanup = postgres({ host: socket, port: PORT, database: 'postgres', max: 1, onnotice: () => {} })
    try { await cleanup`drop database if exists ${cleanup(databaseName)} with (force)` } finally { await cleanup.end() }
  }
})
