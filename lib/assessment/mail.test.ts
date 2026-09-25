import test from 'node:test'
import assert from 'node:assert/strict'
import { assessmentMailOutcome, buildAssessmentMessage, sendAssessmentMail } from './mail'
import { assessmentCampaignId, renderAssessmentMail, teaserScoreLine, type AssessmentMailInput } from './templates'
import { campaignSubject } from '@/lib/email/campaigns'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { sendEmail, type SesSender } from '@/lib/email/ses'
import type { GuardStore } from '@/lib/email/guard'

const noEnv = {} as NodeJS.ProcessEnv
const OUTBOX = 'd498aac9-531a-44f3-bae2-0e16e6dbe9be'
const CASE = 'ef89a192-2526-4fb9-9a65-8a2d152897dc'
const POSTAL = '100 Example Street, Suite 1, Springfield, ST 00000'
const input: AssessmentMailInput = { caseId:CASE,outboxId:OUTBOX,kind:'teaser',email:'success@simulator.amazonses.com',resultUrl:'https://serviceghost.ai/assessment/result/test',calendarUrl:'',reminderConsent:false,unsubscribeUrl:'https://serviceghost.ai/assessment/unsubscribe/test',country:'US' }
const footer = { origin: 'https://serviceghost.ai', postalAddress: POSTAL }

test('assessment mail is a guarded message on the business-leak campaign, tagged with case and outbox', () => {
  const message = buildAssessmentMessage(input,noEnv)
  assert.equal(message.campaignId,'sg-business-leak-v1'); assert.equal(message.kind,'teaser')
  assert.equal(message.objectId,OUTBOX); assert.deepEqual(message.tags,{ case_id:CASE })
  assert.equal(message.optOutUrl,input.unsubscribeUrl, 'the teaser carries the booking CTA, so it needs the opt-out')
  assert.equal(message.listUnsubscribeUrl,undefined)
  const plan = buildAssessmentMessage({...input,kind:'plan'},noEnv)
  assert.equal(plan.optOutUrl,undefined)
})

test('reminders require confirmed consent and use the news campaign with one-click unsubscribe', () => {
  assert.throws(() => buildAssessmentMessage({...input,kind:'reminder_2'},noEnv))
  const message = buildAssessmentMessage({...input,kind:'reminder_2',reminderConsent:true},noEnv)
  assert.equal(message.campaignId,'sg-business-leak-reminders-v1')
  assert.equal(message.listUnsubscribeUrl,'https://serviceghost.ai/api/assessment/unsubscribe?token=test')
})

test('no submitted or collected free text reaches the email; only fixed rubric labels (P6)', () => {
  const report = { score: null, coverage: { assessed: 1, total: 10, unknown: 9 }, strengths: [],
    findings: [{ checkId: 'https', title: 'Secure connection (HTTPS)', observation: '<script>Site-controlled text</script>', whyItMatters: 'x', sourceUrl: 'https://example.com', evidenceRef: 'e1' }] } as unknown as NonNullable<AssessmentMailInput['report']>
  const mail = renderAssessmentMail({...input,report},footer)
  for (const body of [mail.text, mail.html]) {
    assert.doesNotMatch(body, /Site-controlled text|<script>/)
    assert.match(body, /Secure connection \(HTTPS\)/)
    assert.match(body, /Checks that need attention/)
  }
  assert.match(mail.text, /^Hello,/)
})

test('footers: Privacy and Terms on every kind; postal address and stop-all link on the commercial teaser; no CTA on the plan', () => {
  for (const kind of ['teaser','consent','plan'] as const) {
    const mail = renderAssessmentMail({...input,kind,consentUrl:'https://serviceghost.ai/assessment/confirm/test',calendarUrl:'https://api.leadconnectorhq.com/widget/booking/growth'},footer)
    assert.match(mail.text, /Privacy: https:\/\/serviceghost\.ai\/privacy/)
    assert.match(mail.text, /Terms: https:\/\/serviceghost\.ai\/terms/)
    assert.equal(mail.text.includes(POSTAL), kind === 'teaser', kind)
    assert.equal(mail.text.includes('Stop all email from Service Ghost'), kind === 'teaser', kind)
    assert.equal(/Book your free 30-minute/.test(mail.text), kind === 'teaser', `${kind}: booking CTA only on the teaser (#24)`)
  }
})

test('escaping and canonical links prevent injected markup and tracking-token exfiltration', () => {
  assert.throws(() => buildAssessmentMessage({...input,resultUrl:'https://evil.example/result'},noEnv))
  assert.throws(() => buildAssessmentMessage({...input,calendarUrl:'javascript:alert(1)'},noEnv))
  // P3: the worker passes the normalized URL; a mixed-case env value must still match.
  const calendarEnv: NodeJS.ProcessEnv = { ...noEnv, ASSESSMENT_CALENDAR_VERIFIED:'true', ASSESSMENT_CALENDAR_URL:'https://API.LeadConnectorHQ.com/widget/booking/GrowthCal', SG_ASSESSMENT_GHL_CALENDAR_ID:'GrowthCal' }
  const normalized = getAssessmentCalendarUrl(calendarEnv)
  assert.equal(normalized, 'https://api.leadconnectorhq.com/widget/booking/GrowthCal')
  assert.doesNotThrow(() => buildAssessmentMessage({...input,calendarUrl:normalized!},calendarEnv))
  assert.throws(() => buildAssessmentMessage({...input,calendarUrl:'https://api.leadconnectorhq.com/widget/booking/OtherCal'},calendarEnv), /Calendar not configured/)
})

test('guard outcomes map onto outbox states: a lost response stays uncertain and is never retried', () => {
  assert.deepEqual(assessmentMailOutcome({ ok: true, messageId: 'm', sendId: 's' }), { status: 'accepted', messageId: 'm' })
  assert.equal(assessmentMailOutcome({ ok: false, reason: 'ses_outcome_unknown', uncertain: true, retryable: false }).status, 'uncertain')
  assert.equal(assessmentMailOutcome({ ok: false, reason: 'ses_throttled', uncertain: false, retryable: true }).status, 'retryable')
  assert.equal(assessmentMailOutcome({ ok: false, reason: 'ses_rejected', uncertain: false, retryable: false }).status, 'failed')
  assert.equal(assessmentMailOutcome({ ok: false, reason: 'no_consent', uncertain: false, retryable: false }).status, 'failed')
})

test('P15: configuration refusals are blocked (retried after the fix, no attempt used); only a lost SES response is uncertain', async () => {
  for (const reason of ['ses_sending_disabled', 'aws_credentials_unavailable', 'missing_reply_to', 'postal_address_missing', 'guard_store_unavailable'] as const) {
    assert.equal(assessmentMailOutcome({ ok: false, reason, uncertain: false, retryable: reason !== 'missing_reply_to' && reason !== 'postal_address_missing' }).status, 'blocked', reason)
  }
  for (const reason of ['suppressed', 'recipient_no_mx', 'ses_rejected'] as const) {
    assert.equal(assessmentMailOutcome({ ok: false, reason, uncertain: false, retryable: false }).status, 'failed', reason)
  }
  const env = { SG_ASSESSMENT_EMAIL_ENABLED: 'true', SG_ASSESSMENT_PUBLIC_ORIGIN: 'https://serviceghost.ai' } as unknown as NodeJS.ProcessEnv
  const store: GuardStore = { hasConsent: async () => assert.fail('never reached'), recipientCountry: async () => assert.fail('never reached'), isSuppressed: async () => false, reserve: async () => assert.fail('never reached'), complete: async () => {} }
  // A link on another origin is configuration (SG_ASSESSMENT_PUBLIC_ORIGIN vs the app URL); a bad identity is input.
  assert.equal((await sendAssessmentMail({ ...input, resultUrl: 'https://preview.example/assessment/result/test' }, { env, store })).status, 'blocked')
  assert.equal((await sendAssessmentMail({ ...input, calendarUrl: 'https://api.leadconnectorhq.com/widget/booking/unset' }, { env, store })).status, 'blocked')
  assert.deepEqual(await sendAssessmentMail({ ...input, outboxId: 'not valid!' }, { env, store }), { status: 'failed', error: 'Not sent: the message input is invalid' })
  assert.deepEqual(await sendAssessmentMail({ ...input, kind: 'reminder_2' }, { env: { ...env, SG_ASSESSMENT_REMINDERS_ENABLED: 'true' }, store }), { status: 'failed', error: 'Not sent: the message input is invalid' })
})

test('an assessment send goes through the guard to SES with the tenant, sg-tx and a tx From', async () => {
  const sent: NonNullable<Parameters<SesSender['send']>[0]['input']>[] = []
  const client: SesSender = { async send(command) { sent.push(command.input); return { MessageId: 'synthetic' } } }
  const store: GuardStore = { hasConsent: async () => true, recipientCountry: async () => 'US', isSuppressed: async () => false, reserve: async () => ({ ok: true, sendId: 'send-1' }), complete: async () => {} }
  const env = { SG_ASSESSMENT_EMAIL_ENABLED: 'true', SES_REPLY_TO: 'replies@simulator.amazonses.com', SG_SENDER_POSTAL_ADDRESS: POSTAL } as unknown as NodeJS.ProcessEnv
  const outcome = await sendAssessmentMail(input, { env, store, resolveMx: async () => true, transport: (message) => sendEmail(message, { client, env }) })
  assert.deepEqual(outcome, { status: 'accepted', messageId: 'synthetic' })
  assert.equal(sent[0].TenantName,'service-ghost'); assert.equal(sent[0].ConfigurationSetName,'sg-tx')
  assert.equal(sent[0].FromEmailAddress,'Service Ghost <hello@tx.serviceghostmail.com>')
  assert.deepEqual(sent[0].Destination,{ ToAddresses: ['success@simulator.amazonses.com'] })
  const tags = Object.fromEntries((sent[0].EmailTags ?? []).map((t) => [t.Name, t.Value]))
  assert.deepEqual([tags.campaign_id, tags.outbox_id, tags.case_id, tags.message_kind], ['sg-business-leak-v1', OUTBOX, CASE, 'teaser'])
  // Switched off (Phase 1 default): nothing is attempted.
  assert.equal((await sendAssessmentMail(input, { env: noEnv, store })).status, 'blocked')
})

test('D6: the teaser scores the assessed checks; /100 only when every check was assessed; never "score pending"', () => {
  const check = (points: number | null) => ({ status: points === null ? 'unknown' : points >= 5 ? 'pass' : 'fail', points, maxPoints: 10 })
  const partial = { score: null, coverage: { assessed: 3, total: 10, unknown: 7 }, strengths: [], findings: [],
    checks: [check(10), check(10), check(0), ...Array.from({ length: 7 }, () => check(null))] } as unknown as NonNullable<AssessmentMailInput['report']>
  const full = { score: 87, coverage: { assessed: 10, total: 10, unknown: 0 }, strengths: [], findings: [] } as unknown as NonNullable<AssessmentMailInput['report']>
  assert.equal(teaserScoreLine(partial), 'Website checks: 20 of 30 points on the 3 of 10 checks assessed.')
  assert.equal(teaserScoreLine(full), 'Website score: 87/100, with 10 of 10 checks assessed.')
  // Without per-check points (an older stored result) only the count is shown.
  assert.equal(teaserScoreLine({ ...partial, checks: undefined }), '3 of 10 website checks assessed.')
  // A total with unknown checks is never shown, even if one were supplied.
  assert.equal(teaserScoreLine({ ...partial, score: 40 }), 'Website checks: 20 of 30 points on the 3 of 10 checks assessed.')
  for (const report of [partial, full]) {
    const mail = renderAssessmentMail({ ...input, report }, footer)
    for (const body of [mail.text, mail.html]) {
      assert.doesNotMatch(body, /pending|withheld/i)
      assert.equal(/\/100/.test(body), report === full)
      assert.match(body, /\d+ of 10 (website )?checks assessed/)
    }
  }
})

test('every assessment email: template subject, Privacy/Terms, no reply wording; commercial kinds add the postal address and the stop-all link (C1, C3, C5, F4, U4)', () => {
  const kinds = ['teaser', 'consent', 'plan', 'reminder_2', 'reminder_5'] as const
  for (const kind of kinds) {
    const mail = renderAssessmentMail({ ...input, kind, reminderConsent: true, consentUrl: 'https://serviceghost.ai/assessment/confirm/test', calendarUrl: 'https://api.leadconnectorhq.com/widget/booking/growth' }, footer)
    const commercial = kind === 'teaser' || kind.startsWith('reminder_')
    assert.equal(mail.commercial, commercial, kind)
    assert.equal(mail.subject, campaignSubject(assessmentCampaignId(kind), kind), kind)
    assert.doesNotMatch(mail.subject, /example|serviceghost\.ai|@/, `${kind}: no submitted or site text in the subject`)
    for (const body of [mail.text, mail.html]) {
      assert.match(body, /https:\/\/serviceghost\.ai\/privacy/, kind)
      assert.match(body, /https:\/\/serviceghost\.ai\/terms/, kind)
      assert.doesNotMatch(body, /reply/i, `${kind}: no reply wording until a Reply-To mailbox receives mail`)
      assert.equal(body.includes(POSTAL), commercial, `${kind}: postal address`)
      assert.equal(/Stop all email from Service Ghost/.test(body), commercial, `${kind}: stop-all link`)
      assert.equal(body.includes(input.unsubscribeUrl), commercial, `${kind}: opt-out URL`)
    }
    assert.doesNotMatch(mail.text, /Book your free Growth Assessment/, `${kind}: the old plan CTA is gone (#24)`)
    if (kind === 'plan') assert.doesNotMatch(mail.text, /Book/, 'the plan has no booking CTA (#24)')
  }
})

test('without SG_SENDER_POSTAL_ADDRESS the guard refuses the teaser as postal_address_missing (blocked, P15); the plan still sends', async () => {
  const client: SesSender = { async send() { return { MessageId: 'synthetic' } } }
  const store: GuardStore = { hasConsent: async () => true, recipientCountry: async () => 'US', isSuppressed: async () => false, reserve: async () => ({ ok: true, sendId: 'send-1' }), complete: async () => {} }
  const env = { SG_ASSESSMENT_EMAIL_ENABLED: 'true', SES_REPLY_TO: 'replies@simulator.amazonses.com' } as unknown as NodeJS.ProcessEnv
  const deps = { env, store, resolveMx: async () => true, transport: (message: Parameters<typeof sendEmail>[0]) => sendEmail(message, { client, env }) }
  assert.deepEqual(await sendAssessmentMail(input, deps), { status: 'blocked', error: 'Not sent (configuration): postal_address_missing' })
  assert.deepEqual(await sendAssessmentMail({ ...input, kind: 'plan' }, deps), { status: 'accepted', messageId: 'synthetic' })
  // No Reply-To mailbox: assessment mail is refused outright (F4).
  const noReply = { ...env, SES_REPLY_TO: '', SG_SENDER_POSTAL_ADDRESS: POSTAL } as unknown as NodeJS.ProcessEnv
  assert.deepEqual(await sendAssessmentMail({ ...input, kind: 'plan' }, { ...deps, env: noReply }), { status: 'blocked', error: 'Not sent (configuration): missing_reply_to' })
})

test('C10: a recipient not known to be in the US gets the scorecard without its booking CTA, and no reminders', async () => {
  for (const country of [null, undefined, 'CA', 'other']) {
    const plain = { ...input, country, calendarUrl: 'https://api.leadconnectorhq.com/widget/booking/growth' }
    const mail = renderAssessmentMail(plain, footer)
    assert.equal(mail.commercial, false, String(country))
    assert.equal(mail.subject, campaignSubject('sg-business-leak-v1', 'teaser'), 'same subject')
    for (const body of [mail.text, mail.html]) {
      assert.doesNotMatch(body, /Book your free 30-minute/)
      assert.equal(body.includes(POSTAL), false)
      assert.doesNotMatch(body, /Stop all email from Service Ghost|link at the bottom/)
      assert.match(body, /View my scorecard/)
    }
    const message = buildAssessmentMessage({ ...input, country }, noEnv)
    assert.equal(message.kind, 'teaser_basic')
    assert.equal(message.optOutUrl, undefined)
    assert.throws(() => buildAssessmentMessage({ ...input, country, kind: 'reminder_2', reminderConsent: true }, noEnv), /US recipient/)
  }
  assert.equal(buildAssessmentMessage(input, noEnv).kind, 'teaser', 'a US recipient keeps the CTA')
  // The basic teaser needs no postal address, so it sends even before the founder supplies one.
  const client: SesSender = { async send() { return { MessageId: 'synthetic' } } }
  const store: GuardStore = { hasConsent: async () => true, recipientCountry: async () => null, isSuppressed: async () => false, reserve: async () => ({ ok: true, sendId: 'send-1' }), complete: async () => {} }
  const env = { SG_ASSESSMENT_EMAIL_ENABLED: 'true', SES_REPLY_TO: 'replies@simulator.amazonses.com' } as unknown as NodeJS.ProcessEnv
  const deps = { env, store, resolveMx: async () => true, transport: (message: Parameters<typeof sendEmail>[0]) => sendEmail(message, { client, env }) }
  assert.deepEqual(await sendAssessmentMail({ ...input, country: 'CA' }, deps), { status: 'accepted', messageId: 'synthetic' })
})
