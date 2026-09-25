import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import postgres from 'postgres'
import { applyMigrations } from '../../db/migrate-guard'
import type { AssessmentEvidence } from './types'

// Explicit disposable Unix-socket opt-in. Never load .env or a deployed DB URL.
const socket = process.env.SG_TEST_PG_SOCKET
test('assessment durable workflow on disposable PostgreSQL', { skip: !socket }, async (suite) => {
  assert.match(socket!, /^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/)
  const databaseName = `sg_assessment_test_${randomUUID().replaceAll('-', '')}`
  const admin = postgres({ host: socket, port: 55439, database: 'postgres', max: 1 })
  await admin`create database ${admin(databaseName)}`
  await admin.end()
  const db = postgres({ host: socket, port: 55439, database: databaseName, max: 4 })
  let closeApp: (() => Promise<void>) | undefined
  const originalFetch = globalThis.fetch
  try {
    // Same guarded runner and chain (0000 baseline + 0001-0007) as production.
    await applyMigrations(db)
    process.env.DATABASE_URL = `postgres:///${databaseName}`
    process.env.PGHOST = socket
    process.env.PGPORT = '55439'
    delete process.env.DATABASE_URL_POOLED
    process.env.SG_ASSESSMENT_TOKEN_SECRET = `synthetic-test-${randomUUID()}`
    process.env.SG_ASSESSMENT_PUBLIC_ORIGIN = 'http://localhost:3000'
    process.env.ASSESSMENT_CALENDAR_URL = 'https://api.leadconnectorhq.com/widget/booking/synthetic-calendar'
    process.env.ASSESSMENT_CALENDAR_VERIFIED = 'true'
    process.env.SG_ASSESSMENT_EMAIL_ENABLED = 'true'
    process.env.SG_ASSESSMENT_REMINDERS_ENABLED = 'false'
    process.env.SG_ASSESSMENT_GHL_LOCATION_ID = 'synthetic-location'
    process.env.SG_ASSESSMENT_GHL_CALENDAR_ID = 'synthetic-calendar'
    globalThis.fetch = async () => { throw new Error('External network is forbidden in workflow tests') }
    const repo = await import('./repository')
    const workflow = await import('./workflow')
    const access = await import('./access')
    const { platformDb, emailDb } = await import('@/lib/platform/database')
    closeApp = async () => { await platformDb().$client.end(); await emailDb().$client.end() }
    // Each synthetic owner gets its own registrable domain, so the shared
    // per-domain intake cap (lib/intake/limits.ts) never couples tests.
    const intake = (overrides: Record<string, unknown> = {}) => ({ requestKey: randomUUID(), name: 'Synthetic owner', email: `owner@${randomUUID()}.test`, website: `https://${randomUUID()}.example.test`, country: 'US', ...overrides })
    // No DNS in tests: the MX lookup is a fake that says the domain accepts mail.
    const create = (input: unknown, options: Parameters<typeof repo.createAssessment>[1] = {}) => repo.createAssessment(input, { resolveMx: async () => true, ...options })
    const evidence = (url: string, eligible: AssessmentEvidence['eligibility'] = 'eligible'): AssessmentEvidence => ({ version: '1', websiteUrl: url, collectedAt: new Date().toISOString(), eligibility: eligible,
      pages: [{ url, requestedUrl: url, status: 200, collectedAt: new Date().toISOString(), title: 'Synthetic business', text: 'Synthetic plumbing business', links: [], truncated: false }],
      observations: [{ id: 'https', checkId: 'https', result: 'pass', sourceUrl: url, snippet: 'HTTPS response received', limitations: [], basis: 'http' }], limitations: ['Synthetic limited evidence'] })
    const isolate = async () => {
      await db`update assessment_jobs set state='failed', lease_token=null, lease_expires_at=null where state in ('queued','running')`
      await db`update assessment_outbox set state='cancelled', lease_token=null, lease_expires_at=null where state in ('queued','sending')`
      await db`delete from intake_attempts`
    }
    const ready = async (overrides: Record<string, unknown> = {}) => {
      const row = await create(intake(overrides))
      await workflow.runNextAssessmentCollection(async (url) => evidence(url))
      return row
    }
    const eventTime = () => new Date(Date.now() + 1000).toISOString()

    await suite.test('concurrent request replay creates one lead, case and intent of each job kind', async () => {
      const input = intake({ reminderConsent: true })
      const [a,b] = await Promise.all([create(input), create(input)])
      assert.equal(a.id, b.id)
      assert.equal(a.resultUrl, b.resultUrl)
      assert.equal(a.resultUrl.split('/').at(-1), access.assessmentToken(a.id,'preview'))
      assert.notEqual(a.resultUrl.split('/').at(-1), access.assessmentToken(a.id,'result'))
      assert.equal((await db`select * from assessment_cases`).length, 1)
      assert.equal((await db`select * from leads`).length, 1)
      // B6: the lead lands where /ops/triage and the internal alert expect it,
      // and only the call that created the case returns it (one alert, no replays).
      assert.equal((await db`select source from leads`)[0].source, 'assessment')
      assert.equal([a, b].filter((result) => result.lead).length, 1)
      assert.deepEqual((await db`select kind from assessment_jobs order by kind`).map((r) => r.kind), ['collect','crm'])
      await assert.rejects(create({ ...input, requestKey: randomUUID(), website: String(input.website).replace('https://','http://www.') }), /private result link/)
      await assert.rejects(create({ ...input, email: 'other@example.test' }), /already used/)
      const [stored] = await db`select * from assessment_cases where id=${a.id}`
      assert.notEqual(stored.result_token_hash, a.resultUrl.split('/').at(-1))
      assert.equal(stored.reminder_confirmed_at, null)
    })

    await suite.test('private result reads are reusable and purpose-separated; draft plan never leaks', async () => {
      const [row] = await db`select * from assessment_cases limit 1`
      const token = access.assessmentToken(row.id, 'result')
      const before = (await db`select count(*)::int as count from assessment_events`)[0].count
      for (let i = 0; i < 3; i++) assert.equal((await repo.getAssessmentByToken(token))?.id, row.id)
      assert.equal((await db`select count(*)::int as count from assessment_events`)[0].count, before)
      assert.equal(await repo.getAssessmentByToken(access.assessmentToken(row.id, 'consent')), null)
      assert.equal(await repo.getAssessmentByToken('bad'), null)
      await db`insert into platform_users (id,name,email) values ('synthetic-operator','Synthetic operator','operator@example.test')`
      await db`insert into assessment_plans(case_id,version,content,created_by) values(${row.id},1,'{"summary":"private draft"}','synthetic-operator')`
      assert.equal((await repo.getAssessmentByToken(token))?.actionPlan, null)
      await assert.rejects(db`update assessment_plans set released_at=now() where case_id=${row.id}`, { code:'23514' })
      await db`update assessment_plans set reviewed_by='synthetic-operator', released_at=now() where case_id=${row.id}`
      assert.deepEqual((await repo.getAssessmentByToken(token))?.actionPlan, { summary:'private draft' })
      await db`update assessment_cases set questionnaire='{"priority":"private owner answer"}',booked_at=now(),stage='proposal' where id=${row.id}`
      const previewToken=access.assessmentToken(row.id,'preview')
      const preview=await repo.getAssessmentByToken(previewToken)
      assert.equal(preview?.ownerAccess,false)
      assert.equal(preview?.questionnaire,null); assert.equal(preview?.actionPlan,null); assert.equal(preview?.releasedAt,null)
      assert.equal(preview?.bookedAt,null); assert.equal(preview?.reminderRequested,false); assert.equal(preview?.stage,'requested')
      await assert.rejects(repo.saveAssessmentQuestionnaire(previewToken,{priority:'attack',inquirySource:'',inquiryVolume:'',responseProcess:'',constraint:'',decisionMaker:''}),/Link unavailable/)
      assert.equal((await repo.getAssessmentByToken(token))?.questionnaire?.priority,'private owner answer')
      await db`update assessment_cases set booked_at=null,stage='requested' where id=${row.id}`
      await db`update assessment_cases set token_expires_at=now()-interval '1 second' where id=${row.id}`
      assert.equal(await repo.getAssessmentByToken(token), null)
      await db`update assessment_cases set token_expires_at=now()+interval '1 day' where id=${row.id}`
    })

    await suite.test('two collectors claim one job once and enqueue unique teaser and consent', async () => {
      let calls = 0
      await Promise.all([1,2].map(() => workflow.runNextAssessmentCollection(async (url) => { calls++; return evidence(url) })))
      assert.equal(calls, 1)
      assert.deepEqual((await db`select kind from assessment_outbox order by kind`).map((r) => r.kind), ['consent','teaser'])
      const [row] = await db`select * from assessment_cases limit 1`
      assert.equal(row.status, 'ready')
      assert.equal(row.public_result.score, null, 'Unknown measurements are not invented to manufacture /100')
      assert.equal(await workflow.runNextAssessmentCollection(async (url) => evidence(url)), null)
    })

    await suite.test('email sends carry actual teaser and are exclusive; confirmation schedules only two reminders', async () => {
      await db`update assessment_outbox set available_at=now()+interval '1 day' where kind='consent'`
      let sends = 0
      const results = await Promise.all([1,2].map(() => workflow.runNextAssessmentEmail(async (mail) => {
        sends++; assert.equal(mail.kind, 'teaser'); assert.equal(mail.report?.score, null)
        assert.equal(mail.resultUrl.split('/').at(-1),access.assessmentToken(mail.caseId,'result'))
        assert.equal(mail.report?.coverage.assessed, 1)
        return { status:'accepted' as const, messageId:'synthetic-teaser-message' }
      })))
      assert.equal(sends, 1)
      assert.equal(results.filter(Boolean).length, 1)
      assert.equal((await db`select * from assessment_outbox where kind like 'reminder_%'`).length, 0)
      const [row] = await db`select id from assessment_cases limit 1`
      await Promise.all([1,2].map(() => repo.confirmAssessmentReminders(access.assessmentToken(row.id, 'consent'))))
      const reminders = await db`select kind, available_at > now()+interval '1 day' as future from assessment_outbox where kind like 'reminder_%'`
      assert.equal(reminders.length, 2)
      assert.ok(reminders.every((r) => r.future))
      assert.equal((await db`select * from assessment_events where type='reminders_confirmed'`).length, 1)
      await db`update assessment_outbox set available_at=now() where kind like 'reminder_%'`
      assert.equal(await workflow.runNextAssessmentEmail(async () => { throw new Error('Disabled reminders must never send') }), null)
    })

    await suite.test('signed booking waits for exact contact mapping, then resolves and stops reminders', async () => {
      const [row] = await db`select * from assessment_cases limit 1`
      const event = { provider:'ghl' as const, eventId:'synthetic-booking', type:'booking' as const, occurredAt:eventTime(), locationId:'synthetic-location', calendarId:'synthetic-calendar', contactId:'synthetic-contact', appointmentId:'synthetic-appointment' }
      assert.equal((await repo.consumeVerifiedAssessmentEvent(event)).status, 'review')
      assert.equal((await repo.consumeVerifiedAssessmentEvent(event)).status, 'review', 'An unresolved verified event must remain visible on retry')
      process.env.SG_ASSESSMENT_GHL_SYNC_ENABLED = 'true'
      process.env.SG_ASSESSMENT_GHL_EMAIL_DEDUP_VERIFIED = 'true'
      process.env.SG_ASSESSMENT_GHL_EMAIL_WORKFLOWS_DISABLED = 'true'
      process.env.GHL_LOCATION_ID = 'synthetic-location'
      process.env.GHL_PIT_TOKEN = 'synthetic-not-used'
      assert.equal((await workflow.runNextAssessmentContactSync(async () => ({ status:'matched', contactId:'synthetic-contact', locationId:'synthetic-location' })))?.state, 'succeeded')
      const [updated] = await db`select * from assessment_cases where id=${row.id}`
      assert.equal(updated.stage,'booked'); assert.ok(updated.booked_at); assert.ok(updated.reminder_stopped_at)
      assert.equal((await db`select * from assessment_outbox where case_id=${row.id} and kind like 'reminder_%' and state='queued'`).length, 0)
      assert.equal((await db`select status from assessment_events where provider_event_id='synthetic-booking'`)[0].status,'processed')
      assert.equal((await repo.consumeVerifiedAssessmentEvent(event)).status,'duplicate')
    })

    await suite.test('collection exception holds automatic delivery; expired safe collection retries', async () => {
      await isolate()
      const row = await create(intake())
      await db`update assessment_jobs set state='running', attempts=1, lease_token=${randomUUID()}, lease_expires_at=now()-interval '1 second' where case_id=${row.id} and kind='collect'`
      assert.equal((await workflow.runNextAssessmentCollection(async (url) => evidence(url,'unknown')))?.state,'review')
      assert.equal((await db`select * from assessment_outbox where case_id=${row.id}`).length,0)
      assert.equal((await repo.getAssessmentByToken(access.assessmentToken(row.id,'result')))?.publicResult,null)
    })

    await suite.test('unknown CRM acceptance is quarantined and never upserted twice', async () => {
      await isolate()
      const row = await create(intake())
      let calls=0
      assert.equal((await workflow.runNextAssessmentContactSync(async () => { calls++; return { status:'uncertain',error:'Synthetic timeout' } }))?.state,'uncertain')
      assert.equal(await workflow.runNextAssessmentContactSync(async () => { calls++; throw new Error('No retry') }),null)
      assert.equal(calls,1)
      assert.equal((await db`select status from assessment_events where case_id=${row.id} and type='crm_uncertain'`)[0].status,'review')
    })

    await suite.test('ambiguous verified booking stops every mapped recipient while attribution stays under review', async () => {
      await isolate()
      const first=await ready({reminderConsent:true}), second=await ready({reminderConsent:true})
      await db`update assessment_cases set ghl_contact_id='ambiguous-contact',ghl_location_id='synthetic-location',reminder_confirmed_at=now() where id in (${first.id},${second.id})`
      await db`insert into assessment_outbox(case_id,kind) values(${first.id},'reminder_2'),(${second.id},'reminder_2')`
      assert.equal((await repo.consumeVerifiedAssessmentEvent({provider:'ghl',eventId:'ambiguous-booking',type:'booking',occurredAt:eventTime(),locationId:'synthetic-location',calendarId:'synthetic-calendar',contactId:'ambiguous-contact'})).status,'review')
      assert.equal((await db`select * from assessment_cases where id in (${first.id},${second.id}) and reminder_stopped_at is not null`).length,2)
      assert.equal((await db`select * from assessment_cases where id in (${first.id},${second.id}) and booked_at is not null`).length,0)
      assert.equal((await db`select * from assessment_outbox where case_id in (${first.id},${second.id}) and kind='reminder_2' and state='queued'`).length,0)
    })

    await suite.test('unknown email acceptance is never blindly retried and signed delivery reconciles it', async () => {
      await isolate()
      const row = await ready()
      let calls=0
      const sent = await workflow.runNextAssessmentEmail(async () => { calls++; return { status:'uncertain', error:'Synthetic timeout' } })
      assert.equal(sent?.state,'uncertain')
      assert.equal(await workflow.runNextAssessmentEmail(async () => { calls++; throw new Error('No retry') }),null)
      assert.equal(calls,1)
      assert.equal((await repo.consumeVerifiedAssessmentEvent({ provider:'ses',eventId:'synthetic-delivery',type:'delivery',occurredAt:eventTime(),caseId:row.id,outboxId:sent!.outboxId,messageId:'synthetic-late-delivery' })).status,'processed')
      const [intent] = await db`select * from assessment_outbox where id=${sent!.outboxId}`
      assert.equal(intent.state,'delivered'); assert.ok(intent.accepted_at); assert.ok(intent.delivered_at)
      assert.equal((await repo.consumeVerifiedAssessmentEvent({ provider:'ses',eventId:'synthetic-wrong-message',type:'delivery',occurredAt:eventTime(),caseId:row.id,outboxId:sent!.outboxId,messageId:'different-message' })).status,'review')
    })

    await suite.test('event arriving before send acknowledgement is preserved; stale sending is quarantined', async () => {
      await isolate()
      const row = await ready()
      const [intent] = await db`update assessment_outbox set state='sending',attempts=1,attempted_at=now(),lease_token=${randomUUID()},lease_expires_at=now()+interval '1 minute' where case_id=${row.id} returning id`
      await repo.consumeVerifiedAssessmentEvent({ provider:'ses',eventId:'synthetic-fast-delivery',type:'delivery',occurredAt:eventTime(),caseId:row.id,outboxId:intent.id,messageId:'synthetic-fast-message' })
      assert.equal((await db`select state from assessment_outbox where id=${intent.id}`)[0].state,'delivered')
      // A crashed send is uncertain only when the guard reserved an email_sends row for it (P15).
      const other = await ready()
      const [reservedIntent] = await db`update assessment_outbox set state='sending',attempts=1,attempted_at=now(),lease_token=${randomUUID()},lease_expires_at=now()-interval '1 second' where case_id=${other.id} returning id`
      await db`insert into email_sends(campaign_id,stream,message_kind,object_id,recipient_hash,domain_hash,status) values('sg-business-leak-v1','tx','teaser',${reservedIntent.id},'synthetic-hash','synthetic-domain','reserved')`
      const neverSent = await ready()
      await db`update assessment_outbox set state='sending',attempts=1,attempted_at=now(),lease_token=${randomUUID()},lease_expires_at=now()-interval '1 second' where case_id=${neverSent.id}`
      assert.equal(await workflow.runNextAssessmentEmail(async () => { throw new Error('Stale sends cannot replay') }),null)
      assert.equal((await db`select state from assessment_outbox where case_id=${other.id}`)[0].state,'uncertain')
      assert.deepEqual({ ...(await db`select state, error_code from assessment_outbox where case_id=${neverSent.id}`)[0] }, { state: 'failed', error_code: 'send_lease_expired_before_provider' })
      assert.equal((await db`select type from assessment_events where case_id=${neverSent.id} and type='email_failed' and status='review'`).length, 1)
    })

    await suite.test('unsubscribe stops all cases for recipient and future cases cannot bypass it', async () => {
      await isolate()
      const email = `${randomUUID()}@example.test`
      const first=await ready({ email }), second=await ready({ email })
      await repo.unsubscribeAssessment(access.assessmentToken(first.id,'unsubscribe'), 'all')
      assert.equal((await db`select * from assessment_cases where email=${email} and suppressed_at is not null`).length,2)
      assert.equal((await db`select * from assessment_outbox where case_id=${second.id} and state='queued'`).length,0)
      // Brand-wide too: the email guard refuses this address on every campaign (U5, U8).
      const { recipientHash } = await import('@/lib/email/hash')
      assert.deepEqual((await db`select reason, source from email_suppressions where recipient_hash=${recipientHash(email)}`).map((r) => [r.reason, r.source]), [['unsubscribe','unsubscribe_link']])
      const third=await ready({ email })
      assert.equal((await workflow.runNextAssessmentEmail(async () => { throw new Error('Suppressed recipient must never send') }))?.state,'cancelled')
      assert.equal((await db`select state from assessment_outbox where case_id=${third.id}`)[0].state,'cancelled')
    })

    await suite.test('RFC 8058: GET changes nothing; multipart and urlencoded one-click stop reminders only; the teaser and plan still send (U2, R1)', async () => {
      await isolate()
      const { POST: unsubscribe, GET: unsubscribePage } = await import('@/app/api/assessment/unsubscribe/route')
      const { recipientHash } = await import('@/lib/email/hash')
      const { isSuppressed } = await import('@/lib/email/store')
      const email = `${randomUUID()}@example.test`
      const row = await create(intake({ email, reminderConsent: true }))
      const token = access.assessmentToken(row.id, 'unsubscribe')
      const state = async () => (await db`select suppressed_at, reminder_stopped_at from assessment_cases where id=${row.id}`)[0]

      const get = await unsubscribePage(new Request(`http://localhost:3000/api/assessment/unsubscribe?token=${token}`))
      assert.equal(get.status, 303)
      assert.equal(get.headers.get('location'), `http://localhost:3000/assessment/unsubscribe/${token}`)
      assert.deepEqual({ ...(await state()) }, { suppressed_at: null, reminder_stopped_at: null }, 'a GET never unsubscribes')

      const multipart = new FormData()
      multipart.set('List-Unsubscribe', 'One-Click')
      const oneClick = await unsubscribe(new Request(`http://localhost:3000/api/assessment/unsubscribe?token=${token}`, { method: 'POST', body: multipart }))
      assert.equal(oneClick.status, 200)
      assert.equal(oneClick.headers.get('location'), null, 'never a redirect')
      const replay = await unsubscribe(new Request(`http://localhost:3000/api/assessment/unsubscribe?token=${token}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click' }))
      assert.equal(replay.status, 200, 'urlencoded one-click, replayed: still 200')
      const stopped = await state()
      assert.equal(stopped.suppressed_at, null)
      assert.ok(stopped.reminder_stopped_at)
      const hash = recipientHash(email)
      assert.deepEqual((await db`select source, campaign_id from email_marketing_opt_outs where recipient_hash=${hash}`).map((r) => [r.source, r.campaign_id]), [['one_click', 'sg-business-leak-reminders-v1']])
      assert.equal((await db`select * from email_suppressions where recipient_hash=${hash}`).length, 0)
      assert.equal(await isSuppressed(hash, { ignoreUnsubscribe: false, marketing: false }), false, 'tx mail (teaser, plan) is not blocked')
      assert.equal(await isSuppressed(hash, { ignoreUnsubscribe: false, marketing: true }), true, 'news mail (reminders) is')

      // The requested teaser still goes out; the reminder confirmation does not.
      await workflow.runNextAssessmentCollection(async (url) => evidence(url))
      const sent: string[] = []
      const send = async (mail: { kind: string }) => { sent.push(mail.kind); return { status: 'accepted' as const, messageId: randomUUID() } }
      for (let i = 0; i < 3; i++) await workflow.runNextAssessmentEmail(send)
      assert.deepEqual(sent, ['teaser'])
      assert.equal((await db`select state from assessment_outbox where case_id=${row.id} and kind='consent'`)[0].state, 'cancelled')
      // So does a released plan.
      await db`insert into assessment_outbox(case_id,kind,plan_version) values(${row.id},'plan',1)`
      await workflow.runNextAssessmentEmail(send)
      assert.deepEqual(sent, ['teaser', 'plan'])

      // A complaint blocks everything (U7).
      const [teaser] = await db`select id, provider_message_id from assessment_outbox where case_id=${row.id} and kind='teaser'`
      assert.equal((await repo.consumeVerifiedAssessmentEvent({ provider: 'ses', eventId: `complaint-${row.id}`, type: 'complaint', occurredAt: eventTime(), caseId: row.id, outboxId: teaser.id, messageId: teaser.provider_message_id })).status, 'processed')
      assert.ok((await state()).suppressed_at)
      assert.equal(await isSuppressed(hash, { ignoreUnsubscribe: true, marketing: false }), true)
    })

    await suite.test('booking/reply lock orders serialize sends and suppression without deadlock', async () => {
      await isolate()
      const row=await ready({ reminderConsent:true })
      await db`update assessment_cases set reminder_confirmed_at=now(),ghl_contact_id='race-contact',ghl_location_id='synthetic-location' where id=${row.id}`
      let resolveSend!: () => void
      let entered!: () => void
      const inside = new Promise<void>((resolve) => { entered=resolve })
      const release = new Promise<void>((resolve) => { resolveSend=resolve })
      const sending=workflow.runNextAssessmentEmail(async () => { entered(); await release; return { status:'accepted',messageId:'race-message' } })
      await inside
      const booking=repo.consumeVerifiedAssessmentEvent({ provider:'ghl',eventId:'race-booking',type:'booking',occurredAt:eventTime(),locationId:'synthetic-location',calendarId:'synthetic-calendar',contactId:'race-contact' })
      resolveSend()
      await Promise.all([sending,booking])
      assert.equal((await db`select * from assessment_outbox where case_id=${row.id} and kind like 'reminder_%' and state='queued'`).length,0)
      assert.ok((await db`select booked_at from assessment_cases where id=${row.id}`)[0].booked_at)
    })

    await suite.test('global 50/day delivery cap is atomic across simultaneous workers', async () => {
      await isolate()
      await db`update assessment_outbox set attempted_at=now()-interval '2 days'`
      for (let i=0;i<10;i++) {
        const row=await create(intake())
        for (const kind of ['teaser','consent','reminder_2','reminder_5','plan'].slice(0,i===9?4:5)) await db`insert into assessment_outbox(case_id,kind,plan_version,state,attempts,attempted_at,accepted_at,provider_message_id) values(${row.id},${kind},${kind === 'plan' ? 1 : null},'accepted',1,now(),now(),${randomUUID()})`
      }
      await isolate()
      await ready(); await ready()
      let calls=0
      await Promise.all([1,2,3,4].map(() => workflow.runNextAssessmentEmail(async () => { calls++; return { status:'accepted',messageId:randomUUID() } })))
      assert.equal(calls,1)
      assert.equal((await db`select count(*)::int as total from assessment_outbox where attempted_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' and state in ('sending','accepted','delivered','uncertain')`)[0].total,50)
    })

    await suite.test('domain intake budget is atomic and does not trust forwarded IP headers', async () => {
      const domain=`${randomUUID()}.example.test`
      const results=await Promise.allSettled(Array.from({length:7},(_,i)=>create(intake({ website:`${i%2?'http://www.':'https://'}${domain}` }))))
      assert.equal(results.filter((r)=>r.status==='fulfilled').length,5)
    })

    await suite.test('P7 at intake: role, disposable and no-MX addresses are refused; a failed MX lookup holds the case for review', async () => {
      await isolate()
      // Duck-typed: the app and this test may load different builds of zod.
      const fieldError = (pattern: RegExp) => (error: unknown) => (error as Error).name === 'ZodError' &&
        pattern.test(String((error as { flatten(): { fieldErrors: Record<string, string[]> } }).flatten().fieldErrors.email))
      await assert.rejects(create(intake({ email: `postmaster@${randomUUID()}.test` })), fieldError(/Role addresses/))
      await assert.rejects(create(intake({ email: 'abuse+x@example.com' })), fieldError(/Role addresses/))
      await assert.rejects(create(intake({ email: 'owner@mailinator.com' })), fieldError(/Disposable/))
      await assert.rejects(create(intake({ email: 'owner@@broken' })), fieldError(/doesn't look complete/))
      await assert.rejects(create(intake(), { resolveMx: async () => false }), fieldError(/cannot receive mail/))
      assert.equal((await db`select count(*)::int as n from intake_attempts`)[0].n, 0, 'a refused address reserves nothing')

      const held = await create(intake(), { resolveMx: async () => { throw Object.assign(new Error('timeout'), { code: 'ETIMEOUT' }) } })
      assert.equal((await db`select type from assessment_events where case_id=${held.id} and type='email_unverified'`).length, 1)
      assert.equal((await workflow.runNextAssessmentCollection(async (url) => evidence(url)))?.state, 'review')
      assert.equal((await db`select status from assessment_cases where id=${held.id}`)[0].status, 'review')
      assert.equal((await db`select * from assessment_outbox where case_id=${held.id}`).length, 0, 'no teaser is queued until an operator approves')
    })

    await suite.test('P19: per-IP and per-registrable-domain caps on the durable intake', async () => {
      await isolate()
      const { IntakeLimitError, INTAKE_IP_DAILY_CAP, INTAKE_RECIPIENT_DOMAIN_DAILY_CAP } = await import('@/lib/intake/limits')
      const ipHash = 'a'.repeat(64)
      for (let i = 0; i < INTAKE_IP_DAILY_CAP; i++) await create(intake(), { ipHash })
      await assert.rejects(create(intake(), { ipHash }), (error: unknown) => error instanceof IntakeLimitError && error.reason === 'ip_daily_cap')
      assert.ok(await create(intake(), { ipHash: 'b'.repeat(64) }), 'another IP is unaffected')
      assert.ok(await create(intake(), { ipHash: null }), 'an untrusted or unknown IP skips only the per-IP cap')
      assert.doesNotMatch(JSON.stringify(await db`select * from intake_attempts`), /\.test|owner@/, 'hashes only')

      await isolate()
      const company = `${randomUUID()}.test`
      for (let i = 0; i < INTAKE_RECIPIENT_DOMAIN_DAILY_CAP; i++) await create(intake({ email: `person${i}@${i % 2 ? 'mail.' : ''}${company}` }))
      await assert.rejects(create(intake({ email: `person9@${company}` })), (error: unknown) => error instanceof IntakeLimitError && error.reason === 'recipient_domain_daily_cap')
      for (let i = 0; i < INTAKE_RECIPIENT_DOMAIN_DAILY_CAP + 1; i++) await create(intake({ email: `person${i}.${randomUUID().slice(0, 8)}@gmail.com` }))
    })

    await suite.test('the legacy form limits: recipient dedupe within 24 hours, IP cap, pruning after two days', async () => {
      await isolate()
      const { reserveIntakeSlot, INTAKE_IP_DAILY_CAP } = await import('@/lib/intake/limits')
      const slot = (recipient: string, ipHash: string | null = null) => reserveIntakeSlot({ surface: 'legacy_form', ipHash, recipient, dedupeRecipient: true })
      const recipient = `owner@${randomUUID()}.test`
      assert.equal((await slot(recipient)).outcome, 'accepted')
      assert.equal((await slot(recipient)).outcome, 'duplicate')
      assert.equal((await reserveIntakeSlot({ surface: 'assessment', ipHash: null, recipient, dedupeRecipient: true })).outcome, 'accepted', 'dedupe is per form')
      await db`update intake_attempts set created_at = now() - interval '25 hours'`
      assert.equal((await slot(recipient)).outcome, 'accepted', 'after 24 hours it is a new request')
      await isolate()
      const ipHash = 'c'.repeat(64)
      for (let i = 0; i < INTAKE_IP_DAILY_CAP; i++) assert.equal((await slot(`owner@${randomUUID()}.test`, ipHash)).outcome, 'accepted')
      assert.deepEqual(await slot(`owner@${randomUUID()}.test`, ipHash), { outcome: 'refused', reason: 'ip_daily_cap' })
      await db`update intake_attempts set created_at = now() - interval '3 days'`
      const evidence = await db`select id from intake_attempts limit 1`
      await db`update intake_attempts set object_id = ${randomUUID()}, wording_version = 'legacy-assessment-form-v1' where id = ${evidence[0].id}`
      await slot(`owner@${randomUUID()}.test`, ipHash)
      assert.equal((await db`select count(*)::int as n from intake_attempts`)[0].n, 2, 'rows older than two days are pruned, except consent evidence (P4)')
    })

    await suite.test('the legacy capture: one transaction, never a lost lead, and an owner email only for an accepted, verified, challenged request', async () => {
      await isolate()
      process.env.SKIP_ENV_VALIDATION = '1'
      const { captureLegacyLead, LEGACY_REQUEST_WORDING } = await import('@/lib/intake/legacy-capture')
      const { INTAKE_IP_DAILY_CAP } = await import('@/lib/intake/limits')
      const calls = { mx: 0, notify: 0, confirm: 0, sync: 0 }
      const deps = (overrides: Record<string, unknown> = {}) => ({
        ipHash: null as string | null,
        resolveMx: async () => { calls.mx++; return true },
        verifyChallenge: async () => ({ ok: true as const }),
        notify: async () => { calls.notify++ },
        confirm: async () => { calls.confirm++ },
        syncCrm: async () => { calls.sync++ },
        capture: async () => {},
        ...overrides,
      })
      const reset = () => Object.assign(calls, { mx: 0, notify: 0, confirm: 0, sync: 0 })
      const request = (email: string, name = 'Synthetic owner') => ({ website: 'example.test', name, email, notes: 'Scorecard request', surface: 'assessment' as const, challengeToken: 'synthetic' })
      const leadNotes = async (email: string) => (await db`select notes from leads where email = ${email} order by created_at`).map((row) => row.notes as string)

      // Accepted: the lead, its consent evidence, the alert, the confirmation and the CRM sync.
      const accepted = `owner@${randomUUID()}.test`
      assert.equal((await captureLegacyLead(request(accepted), deps())).status, 'success')
      const [lead] = await db`select id from leads where email = ${accepted}`
      const [attempt] = await db`select outcome, object_id, wording_version from intake_attempts where object_id = ${lead.id}`
      assert.deepEqual({ ...attempt }, { outcome: 'accepted', object_id: lead.id, wording_version: LEGACY_REQUEST_WORDING.assessment })
      assert.deepEqual(calls, { mx: 1, notify: 1, confirm: 1, sync: 1 })

      // A repeat within 24 hours: the lead is kept, nothing is sent or synced.
      reset()
      assert.equal((await captureLegacyLead(request(accepted), deps())).status, 'success')
      assert.deepEqual([calls.notify, calls.confirm, calls.sync], [0, 0, 0])
      assert.match((await leadNotes(accepted))[1], /repeat request within 24 hours/)

      // The insert fails: nothing is committed, so the retry is a fresh request, not a duplicate.
      reset()
      const retried = `owner@${randomUUID()}.test`
      await db.unsafe(`alter table leads add constraint sg_test_reject_insert check (name <> 'Reject me')`)
      try {
        assert.equal((await captureLegacyLead(request(retried, 'Reject me'), deps())).status, 'error')
      } finally {
        await db.unsafe('alter table leads drop constraint sg_test_reject_insert')
      }
      assert.equal((await db`select count(*)::int as n from intake_attempts where object_id is null and outcome = 'accepted'`)[0].n, 0, 'no orphan attempt')
      assert.equal((await captureLegacyLead(request(retried, 'Reject me'), deps())).status, 'success')
      assert.deepEqual([calls.notify, calls.confirm, calls.sync], [1, 1, 1], 'the retry alerts, confirms and syncs')
      assert.equal((await leadNotes(retried)).length, 1)

      // A failed challenge or an unverified MX: the lead, the alert and the CRM sync, but no owner email.
      reset()
      const unchallenged = `owner@${randomUUID()}.test`
      await captureLegacyLead(request(unchallenged), deps({ verifyChallenge: async () => ({ ok: false as const, reason: 'invalid' }) }))
      assert.deepEqual([calls.notify, calls.confirm, calls.sync], [1, 0, 1])
      assert.match((await leadNotes(unchallenged))[0], /verification invalid/)

      // No MX: refused, and counted toward the IP cap.
      reset()
      const ipHash = 'd'.repeat(64)
      const noMx = await captureLegacyLead(request(`owner@${randomUUID()}.test`), deps({ ipHash, resolveMx: async () => false }))
      assert.equal(noMx.status, 'error')
      assert.equal((await db`select outcome from intake_attempts where ip_hash = ${ipHash}`)[0].outcome, 'refused_no_mx')

      // Over the IP cap: no DNS lookup, the lead is saved with a note, nothing is sent or synced.
      for (let i = 1; i < INTAKE_IP_DAILY_CAP; i++) await captureLegacyLead(request(`owner@${randomUUID()}.test`), deps({ ipHash }))
      reset()
      const capped = `owner@${randomUUID()}.test`
      assert.equal((await captureLegacyLead(request(capped), deps({ ipHash }))).status, 'success')
      assert.deepEqual(calls, { mx: 0, notify: 0, confirm: 0, sync: 0 })
      assert.match((await leadNotes(capped))[0], /over intake cap \(ip_daily_cap\)/)

      // Over the per-domain cap: the same, from inside the transaction.
      reset()
      const domain = `${randomUUID()}.test`
      for (let i = 0; i < 5; i++) await captureLegacyLead(request(`owner${i}@${domain}`), deps())
      reset()
      assert.equal((await captureLegacyLead(request(`owner5@${domain}`), deps())).status, 'success')
      assert.deepEqual([calls.notify, calls.confirm, calls.sync], [0, 0, 0])
      assert.match((await leadNotes(`owner5@${domain}`))[0], /over intake cap \(recipient_domain_daily_cap\)/)
    })

    await suite.test('public POST boundaries reject wrong origins; one-click unsubscribe is the sole originless mutation', async () => {
      const { POST: consent }=await import('@/app/api/assessment/consent/route')
      const { POST: unsubscribe }=await import('@/app/api/assessment/unsubscribe/route')
      const { GET: sweep }=await import('@/app/api/assessment/sweep/route')
      assert.equal((await consent(new Request('http://localhost:3000/api/assessment/consent',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://attacker.example'},body:'{}'}))).status,403)
      delete process.env.CRON_SECRET
      assert.equal((await sweep(new Request('http://localhost:3000/api/assessment/sweep'))).status,401)
      const row=await create(intake())
      const token=access.assessmentToken(row.id,'unsubscribe')
      assert.equal((await unsubscribe(new Request(`http://localhost:3000/api/assessment/unsubscribe?token=${token}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'List-Unsubscribe=One-Click'}))).status,200)
      // One-click is the reminders' List-Unsubscribe: it stops reminders, not the requested mail (R1).
      const [afterOneClick]=await db`select suppressed_at, reminder_stopped_at from assessment_cases where id=${row.id}`
      assert.equal(afterOneClick.suppressed_at,null); assert.ok(afterOneClick.reminder_stopped_at)
      assert.equal((await unsubscribe(new Request('http://localhost:3000/api/assessment/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://attacker.example'},body:JSON.stringify({token,scope:'all'})}))).status,403)
      assert.equal((await unsubscribe(new Request('http://localhost:3000/api/assessment/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json',Origin:'http://localhost:3000'},body:JSON.stringify({token,scope:'all'})}))).status,200)
      assert.ok((await db`select suppressed_at from assessment_cases where id=${row.id}`)[0].suppressed_at)
      delete process.env.SG_OPERATOR_TENANT_ID
      await assert.rejects(repo.operatorAssessmentAction({caseId:row.id,action:'approve_result',note:'untrusted caller'}),/operator access is not configured/)
    })

    // Operator actions run in a transaction whose MFA-verified sg_operator actor
    // withAssessmentOperator already established; the tests supply one directly.
    const operator = async () => {
      await db`insert into platform_users (id,name,email) values ('synthetic-operator','Synthetic operator','operator@example.test') on conflict do nothing`
      return (input: Parameters<typeof repo.applyOperatorAssessmentAction>[2]) => platformDb().transaction((tx) => repo.applyOperatorAssessmentAction(tx, { userId: 'synthetic-operator' }, input))
    }

    await suite.test('P13: an operator sets eligibility and re-scores the saved evidence; nothing is sent until approval', async () => {
      await isolate()
      const act = await operator()
      const row = await create(intake())
      assert.equal((await workflow.runNextAssessmentCollection(async (url) => evidence(url, 'unknown')))?.state, 'review')
      const [before] = await db`select public_result from assessment_cases where id=${row.id}`
      assert.equal(before.public_result.coverage.assessed, 0, 'an unknown business is not scored')
      await assert.rejects(act({ caseId: row.id, action: 'set_eligibility', eligibility: 'eligible' }), /note required/)
      await act({ caseId: row.id, action: 'set_eligibility', eligibility: 'eligible', note: 'Services page lists roofing and gutters.' })
      const [eligible] = await db`select status, evidence, public_result, flags from assessment_cases where id=${row.id}`
      assert.equal(eligible.status, 'review', 'still held for approval')
      assert.equal(eligible.evidence.eligibility, 'eligible')
      assert.equal(eligible.public_result.coverage.assessed, 1)
      assert.ok(!eligible.flags.some((flag: string) => flag.includes('was not established in the collected headings')))
      assert.equal((await db`select * from assessment_outbox where case_id=${row.id}`).length, 0, 'nothing is queued by re-scoring')
      const [audit] = await db`select details from assessment_events where case_id=${row.id} and type='set_eligibility'`
      assert.deepEqual([audit.details.eligibility, audit.details.score.before.assessed, audit.details.score.after.assessed], ['eligible', 0, 1])

      await act({ caseId: row.id, action: 'approve_result', note: 'Evidence checked.' })
      assert.equal((await db`select state from assessment_outbox where case_id=${row.id} and kind='teaser'`)[0].state, 'queued')
      await act({ caseId: row.id, action: 'set_eligibility', eligibility: 'ineligible', note: 'It is a directory, not a business.' })
      const [ineligible] = await db`select status, public_result from assessment_cases where id=${row.id}`
      assert.equal(ineligible.status, 'review')
      assert.equal(ineligible.public_result.coverage.assessed, 0)
      assert.deepEqual((await db`select state, error_code from assessment_outbox where case_id=${row.id}`).map((r) => [r.state, r.error_code]), [['cancelled', 'operator_ineligible']])
    })

    // The 50/day test above leaves 50 of today's sends in place; later email tests start a fresh day.
    const freshDailyBudget = () => db`update assessment_outbox set attempted_at = attempted_at - interval '2 days' where attempted_at > now() - interval '2 days'`

    await suite.test('P15: failures before SES are failed, configuration is blocked without using attempts, and an operator requeues with an audit event', async () => {
      await isolate(); await freshDailyBudget()
      const act = await operator()
      const teaser = async (caseId: string) => (await db`select id, state, attempts, error_code, available_at > now() as later from assessment_outbox where case_id=${caseId} and kind='teaser'`)[0]

      // Thrown before the guard reserved anything: nothing reached SES, so failed, not uncertain.
      const crashed = await ready()
      assert.equal((await workflow.runNextAssessmentEmail(async () => { throw new Error('crashed before the guard') }))?.state, 'failed')
      const failed = await teaser(crashed.id)
      assert.equal(failed.state, 'failed')
      assert.equal((await db`select * from assessment_events where case_id=${crashed.id} and type='email_failed' and status='review'`).length, 1)

      // Thrown after the reservation: SES may have been called, so uncertain.
      const lost = await ready()
      assert.equal((await workflow.runNextAssessmentEmail(async (mail) => {
        await db`insert into email_sends(campaign_id,stream,message_kind,object_id,recipient_hash,domain_hash,status) values('sg-business-leak-v1','tx','teaser',${mail.outboxId},'synthetic-hash','synthetic-domain','reserved')`
        throw new Error('response lost')
      }))?.state, 'uncertain')

      // Configuration: queued again later, no attempt used, one review event; it sends after the fix.
      const misconfigured = await ready()
      for (let i = 0; i < 2; i++) {
        await db`update assessment_outbox set available_at=now() where case_id=${misconfigured.id}`
        assert.equal((await workflow.runNextAssessmentEmail(async () => ({ status: 'blocked' as const, error: 'Not sent (configuration): missing_reply_to' })))?.state, 'blocked')
      }
      const blocked = await teaser(misconfigured.id)
      assert.deepEqual([blocked.state, blocked.attempts, blocked.later], ['queued', 0, true])
      assert.equal((await db`select * from assessment_events where case_id=${misconfigured.id} and type='email_blocked' and status='review'`).length, 1)
      await db`update assessment_outbox set available_at=now() where case_id=${misconfigured.id}`
      assert.equal((await workflow.runNextAssessmentEmail(async () => ({ status: 'accepted' as const, messageId: randomUUID() })))?.state, 'accepted')

      // Requeue: a failed email goes back with fresh attempts; its review events are resolved; the audit says why.
      await assert.rejects(act({ caseId: crashed.id, action: 'requeue_email', outboxId: failed.id }), /note required/)
      await act({ caseId: crashed.id, action: 'requeue_email', outboxId: failed.id, note: 'Worker crash fixed; nothing was sent.' })
      const requeued = await teaser(crashed.id)
      assert.deepEqual([requeued.state, requeued.attempts, requeued.error_code], ['queued', 0, null])
      assert.equal((await db`select * from assessment_events where case_id=${crashed.id} and provider='worker' and status='review'`).length, 0)
      const [audit] = await db`select actor_id, details from assessment_events where case_id=${crashed.id} and type='requeue_email'`
      assert.equal(audit.actor_id, 'synthetic-operator')
      assert.deepEqual([audit.details.note, audit.details.requeued.previousState, audit.details.requeued.kind], ['Worker crash fixed; nothing was sent.', 'failed', 'teaser'])
      assert.equal((await workflow.runNextAssessmentEmail(async () => ({ status: 'accepted' as const, messageId: randomUUID() })))?.state, 'accepted')

      // An uncertain email whose attempt may have reached SES holds the guard's
      // one-send-per-row cooldown: it is queued for when that ends, not for now
      // (where the guard would only refuse it as object_cooldown).
      const uncertain = await teaser(lost.id)
      assert.equal(uncertain.state, 'uncertain')
      await db`update email_sends set sent_at = now() - interval '1 hour' where object_id = ${uncertain.id}`
      await act({ caseId: lost.id, action: 'requeue_email', outboxId: uncertain.id, note: 'SES events show no acceptance.' })
      const [waiting] = await db`select state, available_at, (available_at - now()) > interval '22 hours' and (available_at - now()) < interval '24 hours' as after_cooldown from assessment_outbox where id=${uncertain.id}`
      assert.deepEqual([waiting.state, waiting.after_cooldown], ['queued', true])
      const [waitAudit] = await db`select details from assessment_events where case_id=${lost.id} and type='requeue_email'`
      assert.equal(new Date(waitAudit.details.requeued.waitsForCooldownUntil).getTime(), new Date(waiting.available_at).getTime())
      assert.equal(await workflow.runNextAssessmentEmail(async () => assert.fail('not before the cooldown ends')), null)
      await db`update assessment_outbox set state='uncertain', available_at=now() where id=${uncertain.id}`

      // Never requeued: an accepted email, an uncertain one SES accepted, or a suppressed recipient.
      await assert.rejects(act({ caseId: crashed.id, action: 'requeue_email', outboxId: failed.id, note: 'again' }), /Only an uncertain, failed or cancelled/)
      await db`update email_sends set status='accepted', message_id=${randomUUID()}, accepted_at=now() where object_id=${uncertain.id}`
      await assert.rejects(act({ caseId: lost.id, action: 'requeue_email', outboxId: uncertain.id, note: 'Checked' }), /SES accepted this email/)
      const cancelled = await ready()
      await act({ caseId: cancelled.id, action: 'suppress', note: 'Owner asked by phone to stop email.' })
      await assert.rejects(act({ caseId: cancelled.id, action: 'requeue_email', outboxId: (await teaser(cancelled.id)).id, note: 'Checked' }), /cannot be requeued/)
      // A cancelled email for a reachable owner can be requeued.
      const held = await ready()
      await act({ caseId: held.id, action: 'hold', note: 'Checking the site first.' })
      assert.equal((await teaser(held.id)).state, 'cancelled')
      await act({ caseId: held.id, action: 'requeue_email', outboxId: (await teaser(held.id)).id, note: 'Checked.' })
      assert.equal((await teaser(held.id)).state, 'queued')
    })

    await suite.test('P17: collection completion keeps an operator hold and a booked stage, and queues no email for either', async () => {
      await isolate(); await freshDailyBudget()
      const act = await operator()
      const held = await create(intake({ reminderConsent: true }))
      await act({ caseId: held.id, action: 'hold', note: 'Checking the site by hand first.' })
      assert.equal((await workflow.runNextAssessmentCollection(async (url) => evidence(url)))?.state, 'review')
      const heldRow = (await db`select status, stage, public_result from assessment_cases where id=${held.id}`)[0]
      assert.deepEqual([heldRow.status, heldRow.stage], ['review', 'teaser_ready'])
      assert.ok(heldRow.public_result, 'the result is saved for the operator')
      assert.equal((await db`select * from assessment_outbox where case_id=${held.id}`).length, 0)
      // Retrying the collection does not lift the hold either.
      await act({ caseId: held.id, action: 'retry_collection', note: 'The site was down.' })
      assert.equal((await workflow.runNextAssessmentCollection(async (url) => evidence(url)))?.state, 'review')
      assert.equal((await db`select status from assessment_cases where id=${held.id}`)[0].status, 'review')
      assert.equal((await db`select * from assessment_outbox where case_id=${held.id}`).length, 0)
      // Approval lifts it.
      await act({ caseId: held.id, action: 'approve_result', note: 'Evidence checked.' })
      assert.equal((await db`select status from assessment_cases where id=${held.id}`)[0].status, 'ready')
      assert.deepEqual((await db`select kind, state from assessment_outbox where case_id=${held.id}`).map((r) => [r.kind, r.state]), [['teaser', 'queued']])

      await isolate()
      const booked = await create(intake())
      await db`update assessment_cases set stage='booked', booked_at=now() where id=${booked.id}`
      assert.equal((await workflow.runNextAssessmentCollection(async (url) => evidence(url)))?.state, 'ready')
      const bookedRow = (await db`select status, stage from assessment_cases where id=${booked.id}`)[0]
      assert.deepEqual([bookedRow.status, bookedRow.stage], ['ready', 'booked'], 'booked is never moved back to teaser_ready')
      assert.equal((await db`select * from assessment_outbox where case_id=${booked.id}`).length, 0, 'no automatic teaser after a booking')
      assert.equal((await db`select details from assessment_events where case_id=${booked.id} and type='result_ready'`)[0].details.reason, 'already_booked')
    })

    await suite.test('P16: approval restores what a hold paused and keeps the stage; the plan email is not blocked by the case status', async () => {
      await isolate(); await freshDailyBudget()
      const act = await operator()
      const row = await ready()
      const sent: string[] = []
      const send = async (mail: { kind: string }) => { sent.push(mail.kind); return { status: 'accepted' as const, messageId: randomUUID() } }
      await workflow.runNextAssessmentEmail(send)
      assert.deepEqual(sent, ['teaser'])
      await act({ caseId: row.id, action: 'save_questionnaire', answers: { priority: 'More booked jobs', inquirySource: '', inquiryVolume: '', responseProcess: '', constraint: '', decisionMaker: '' }, note: 'Call notes.' })
      await act({ caseId: row.id, action: 'save_plan', plan: { summary: 'Synthetic plan', assumptions: [], actions: [{ title: 'Answer every enquiry', owner: 'Owner', effortEstimate: 'Two hours', dueDay: 7, successMeasure: 'Reply time', evidence: 'Owner answer', tradeoff: 'Time' }] } })
      await act({ caseId: row.id, action: 'release_plan', expectedVersion: 1, note: 'Reviewed against the call notes.' })
      assert.equal((await db`select stage from assessment_cases where id=${row.id}`)[0].stage, 'plan_released')

      await act({ caseId: row.id, action: 'hold', note: 'Owner asked to change a priority.' })
      assert.deepEqual((await db`select state, error_code from assessment_outbox where case_id=${row.id} and kind='plan'`).map((r) => [r.state, r.error_code]), [['cancelled', 'operator_hold']])
      await act({ caseId: row.id, action: 'approve_result', note: 'Priority confirmed with the owner.' })
      const approved = (await db`select status, stage from assessment_cases where id=${row.id}`)[0]
      assert.deepEqual([approved.status, approved.stage], ['ready', 'plan_released'], 'approval restores the status and keeps the later stage')
      assert.equal((await db`select state from assessment_outbox where case_id=${row.id} and kind='plan'`)[0].state, 'queued')
      assert.equal((await db`select state from assessment_outbox where case_id=${row.id} and kind='teaser'`)[0].state, 'accepted', 'the sent teaser is not requeued')

      // The plan goes out even if the case is back in review for another reason.
      await db`update assessment_cases set status='review' where id=${row.id}`
      await workflow.runNextAssessmentEmail(send)
      assert.deepEqual(sent, ['teaser', 'plan'])
    })

    await suite.test('R4: overdue reminders are cancelled at send time, and requested mail goes before reminders', async () => {
      await isolate(); await freshDailyBudget()
      const previous = process.env.SG_ASSESSMENT_REMINDERS_ENABLED
      process.env.SG_ASSESSMENT_REMINDERS_ENABLED = 'true'
      try {
        const eligibleForReminders = async (acceptedAgo: string) => {
          const row = await ready({ reminderConsent: true })
          await db`update assessment_outbox set state='accepted', attempts=1, attempted_at=now()-interval '10 days', accepted_at=now(), provider_message_id=${randomUUID()} where case_id=${row.id} and kind='teaser'`
          await db`update assessment_outbox set state='cancelled' where case_id=${row.id} and kind='consent'`
          await db`update assessment_cases set teaser_accepted_at=now()-${acceptedAgo}::interval, reminder_confirmed_at=now(), ghl_contact_id=${randomUUID()}, ghl_location_id='synthetic-location' where id=${row.id}`
          await db`insert into assessment_outbox(case_id,kind,available_at) values(${row.id},'reminder_2',now()-interval '1 minute')`
          return row
        }
        const stale = await eligibleForReminders('10 days')
        const due = await eligibleForReminders('2 days 1 hour')
        // A teaser queued after both reminders still goes first.
        const fresh = await ready()
        await db`update assessment_outbox set available_at=now() where case_id=${fresh.id}`
        const sent: string[] = []
        const send = async (mail: { kind: string; caseId: string }) => { sent.push(`${mail.kind}:${mail.caseId}`); return { status: 'accepted' as const, messageId: randomUUID() } }
        for (let i = 0; i < 4; i++) await workflow.runNextAssessmentEmail(send)
        assert.equal(sent[0], `teaser:${fresh.id}`, 'requested mail before reminders')
        assert.deepEqual(sent.slice(1), [`reminder_2:${due.id}`], 'only the reminder within a day of its slot goes out')
        assert.deepEqual({ ...(await db`select state, error_code from assessment_outbox where case_id=${stale.id} and kind='reminder_2'`)[0] }, { state: 'cancelled', error_code: 'stale_reminder' })
      } finally {
        process.env.SG_ASSESSMENT_REMINDERS_ENABLED = previous
      }
    })

    await suite.test('a revised plan gets its own email intent; a repeated release does not (B4)', async () => {
      const { OUTBOX_PLAN_CONFLICT } = repo
      const { assessmentOutbox } = await import('@/db/schema')
      const row = await create(intake())
      const release = (planVersion: number) => platformDb().insert(assessmentOutbox).values({ caseId: row.id, kind: 'plan', planVersion }).onConflictDoNothing(OUTBOX_PLAN_CONFLICT)
      await release(1); await release(1); await release(2)
      assert.deepEqual((await db`select plan_version from assessment_outbox where case_id=${row.id} and kind='plan' order by plan_version`).map((r) => r.plan_version), [1, 2])
    })

    await suite.test('P4 and C10: each request stores its consent evidence and country; only a US business may ask for reminders', async () => {
      await isolate()
      await assert.rejects(create(intake({ country: undefined })), /Choose where your business is based/)
      const ipHash = 'e'.repeat(64)
      const us = await create(intake({ reminderConsent: true }), { ipHash, form: 'durable:hero' })
      const ca = await create(intake({ reminderConsent: true, country: 'CA' }), { ipHash, form: 'durable:page' })
      const rows = await db`select id, country, reminder_requested from assessment_cases where id in (${us.id}, ${ca.id})`
      assert.deepEqual(Object.fromEntries(rows.map((r) => [r.id, [r.country, r.reminder_requested]])), { [us.id]: ['US', true], [ca.id]: ['CA', false] })
      const [requested] = await db`select details, occurred_at from assessment_events where case_id=${us.id} and type='requested'`
      assert.deepEqual({ ...requested.details, consentVersion: undefined }, { reminderRequested: true, consentVersion: undefined, country: 'US', form: 'durable:hero', wordingVersion: repo.SCORECARD_REQUEST_WORDING_VERSION, ipHash })
      assert.ok(requested.occurred_at)
      const [attempt] = await db`select surface, ip_hash, wording_version from intake_attempts where object_id=${us.id}`
      assert.deepEqual({ ...attempt }, { surface: 'assessment', ip_hash: ipHash, wording_version: repo.SCORECARD_REQUEST_WORDING_VERSION })
      // Collection queues the consent email for the US case only.
      await workflow.runNextAssessmentCollection(async (url) => evidence(url))
      await workflow.runNextAssessmentCollection(async (url) => evidence(url))
      const kinds = await db`select case_id, kind from assessment_outbox where case_id in (${us.id}, ${ca.id}) order by kind`
      assert.deepEqual(kinds.filter((r) => r.case_id === ca.id).map((r) => r.kind), ['teaser'])
      assert.deepEqual(kinds.filter((r) => r.case_id === us.id).map((r) => r.kind), ['consent', 'teaser'])
    })

    await suite.test('the real guard sends from inside the email worker; two workers on one case never exhaust the platform pool', async () => {
      // runNextAssessmentEmail holds a platform connection and the recipient
      // lock around the send; the guard store must not need another platform
      // connection (max 2), or two overlapping sweeps wait on each other forever.
      await isolate()
      const { sendAssessmentMail } = await import('./mail')
      const origin = process.env.SG_ASSESSMENT_PUBLIC_ORIGIN
      process.env.SG_ASSESSMENT_PUBLIC_ORIGIN = 'https://serviceghost.test'
      let timer: NodeJS.Timeout | undefined
      try {
        const row = await ready({ reminderConsent: true })
        await db`update assessment_outbox set available_at=now() where case_id=${row.id}`
        assert.deepEqual((await db`select kind from assessment_outbox where case_id=${row.id} and state='queued' order by kind`).map((r) => r.kind), ['consent', 'teaser'])
        const env = { ...process.env, SG_SENDER_POSTAL_ADDRESS: 'Synthetic postal address, Suite 0', SES_REPLY_TO: 'reply@simulator.amazonses.com' }
        const transported: string[] = []
        // A fake SES transport: nothing leaves the process. It takes a moment,
        // so both workers are inside their send transactions at once.
        const send = (mail: Parameters<typeof sendAssessmentMail>[0]) => sendAssessmentMail(mail, {
          env, resolveMx: async () => true,
          transport: async (message) => { transported.push(message.tags.message_kind); await new Promise((r) => setTimeout(r, 100)); return { ok: true, messageId: randomUUID() } },
        })
        const deadlock = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('email workers did not finish: the pool is exhausted')), 20_000) })
        const results = await Promise.race([Promise.all([workflow.runNextAssessmentEmail(send), workflow.runNextAssessmentEmail(send)]), deadlock])
        assert.deepEqual(results.map((r) => r?.state).sort(), ['accepted', 'accepted'])
        assert.deepEqual(transported.sort(), ['consent', 'teaser'])
        assert.deepEqual((await db`select state from assessment_outbox where case_id=${row.id} and kind in ('teaser','consent')`).map((r) => r.state), ['accepted', 'accepted'])
        const sends = await db`select s.status from email_sends s join assessment_outbox o on o.id::text = s.object_id where o.case_id=${row.id}`
        assert.deepEqual(sends.map((r) => r.status), ['accepted', 'accepted'], 'both sends recorded by the real store')
      } finally {
        clearTimeout(timer)
        process.env.SG_ASSESSMENT_PUBLIC_ORIGIN = origin
      }
    })

    await suite.test('invalid money, consent, leases and plan effort are rejected', async () => {
      const [row]=await db`select id from assessment_cases limit 1`
      await assert.rejects(db`update assessment_cases set cash_collected_cents=-1 where id=${row.id}`,{code:'23514'})
      await assert.rejects(db`update assessment_jobs set state='running' where case_id=${row.id} and kind='collect'`,{code:'23514'})
      assert.equal(repo.assessmentPlanSchema.safeParse({summary:'Plan',actions:[{title:'Fix',owner:'Owner',dueDay:5,successMeasure:'Measure',evidence:'Observation',tradeoff:'Constraint'}],assumptions:[]}).success,false)
      assert.equal(repo.assessmentIntakeSchema.safeParse(intake({website:'not-a-domain'})).success,false)
    })
  } finally {
    globalThis.fetch=originalFetch
    if (closeApp) await closeApp()
    await db.end()
    const cleanup=postgres({host:socket,port:55439,database:'postgres',max:1})
    try { await cleanup`drop database ${cleanup(databaseName)}` } finally { await cleanup.end() }
  }
})
