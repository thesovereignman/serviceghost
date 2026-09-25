import test from 'node:test'
import assert from 'node:assert/strict'
import { assessmentMailOutcome, buildAssessmentMessage, sendAssessmentMail } from './mail'
import { renderAssessmentMail, type AssessmentMailInput } from './templates'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { sendEmail, type SesSender } from '@/lib/email/ses'
import type { GuardStore } from '@/lib/email/guard'

const noEnv = {} as NodeJS.ProcessEnv
const OUTBOX = 'd498aac9-531a-44f3-bae2-0e16e6dbe9be'
const CASE = 'ef89a192-2526-4fb9-9a65-8a2d152897dc'
const POSTAL = '100 Example Street, Suite 1, Springfield, ST 00000'
const input: AssessmentMailInput = { caseId:CASE,outboxId:OUTBOX,kind:'teaser',email:'success@simulator.amazonses.com',resultUrl:'https://serviceghost.ai/assessment/result/test',calendarUrl:'',reminderConsent:false,unsubscribeUrl:'https://serviceghost.ai/assessment/unsubscribe/test' }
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

test('an assessment send goes through the guard to SES with the tenant, sg-tx and a tx From', async () => {
  const sent: NonNullable<Parameters<SesSender['send']>[0]['input']>[] = []
  const client: SesSender = { async send(command) { sent.push(command.input); return { MessageId: 'synthetic' } } }
  const store: GuardStore = { hasConsent: async () => true, isSuppressed: async () => false, reserve: async () => ({ ok: true, sendId: 'send-1' }), complete: async () => {} }
  const env = { SG_ASSESSMENT_EMAIL_ENABLED: 'true', SES_REPLY_TO: 'replies@simulator.amazonses.com', SG_SENDER_POSTAL_ADDRESS: POSTAL } as unknown as NodeJS.ProcessEnv
  const outcome = await sendAssessmentMail(input, { env, store, resolveMx: async () => true, transport: (message) => sendEmail(message, { client, env }) })
  assert.deepEqual(outcome, { status: 'accepted', messageId: 'synthetic' })
  assert.equal(sent[0].TenantName,'service-ghost'); assert.equal(sent[0].ConfigurationSetName,'sg-tx')
  assert.equal(sent[0].FromEmailAddress,'Service Ghost <hello@tx.serviceghostmail.com>')
  assert.deepEqual(sent[0].Destination,{ ToAddresses: ['success@simulator.amazonses.com'] })
  const tags = Object.fromEntries((sent[0].EmailTags ?? []).map((t) => [t.Name, t.Value]))
  assert.deepEqual([tags.campaign_id, tags.outbox_id, tags.case_id, tags.message_kind], ['sg-business-leak-v1', OUTBOX, CASE, 'teaser'])
  // Switched off (Phase 1 default): nothing is attempted.
  assert.equal((await sendAssessmentMail(input, { env: noEnv, store })).status, 'retryable')
})
