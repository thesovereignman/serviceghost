import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAssessmentMessage, classifyMailError } from './mail'
import { renderAssessmentMail, type AssessmentMailInput } from './templates'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
const noEnv = {} as NodeJS.ProcessEnv
const input: AssessmentMailInput = { caseId:'case-1',outboxId:'outbox-1',kind:'teaser',email:'owner@example.com',recipientName:'<script>alert(1)</script>',resultUrl:'https://serviceghost.ai/assessment/result/test',calendarUrl:'',reminderConsent:false,unsubscribeUrl:'https://serviceghost.ai/assessment/unsubscribe/test' }
test('transactional mail uses SES tenant, tx identity and durable correlation tags', () => {
  const message = buildAssessmentMessage(input,noEnv)
  assert.equal(message.TenantName,'service-ghost'); assert.equal(message.ConfigurationSetName,'sg-tx')
  assert.match(message.FromEmailAddress!, /@tx.serviceghostmail.com/)
  assert.ok(message.EmailTags?.some(t => t.Name==='outbox_id' && t.Value==='outbox-1'))
  assert.equal(message.Destination?.ToAddresses?.length,1)
})
test('reminders require confirmed consent and use the news stream', () => {
  assert.throws(() => buildAssessmentMessage({...input,kind:'reminder_2'},noEnv))
  const message = buildAssessmentMessage({...input,kind:'reminder_2',reminderConsent:true},noEnv)
  assert.equal(message.ConfigurationSetName,'sg-news')
  assert.ok(message.Content?.Simple?.Headers?.some(h=>h.Name==='List-Unsubscribe-Post'))
})
test('escaping and canonical links prevent injected markup and tracking-token exfiltration', () => {
  assert.doesNotMatch(renderAssessmentMail(input).html, /<script>/)
  assert.throws(() => buildAssessmentMessage({...input,resultUrl:'https://evil.example/result'},noEnv))
  assert.throws(() => buildAssessmentMessage({...input,calendarUrl:'javascript:alert(1)'},noEnv))
  // P3: the worker passes the normalized URL; a mixed-case env value must still match.
  const calendarEnv: NodeJS.ProcessEnv = { ...noEnv, ASSESSMENT_CALENDAR_VERIFIED:'true', ASSESSMENT_CALENDAR_URL:'https://API.LeadConnectorHQ.com/widget/booking/GrowthCal', SG_ASSESSMENT_GHL_CALENDAR_ID:'GrowthCal' }
  const normalized = getAssessmentCalendarUrl(calendarEnv)
  assert.equal(normalized, 'https://api.leadconnectorhq.com/widget/booking/GrowthCal')
  assert.doesNotThrow(() => buildAssessmentMessage({...input,calendarUrl:normalized!},calendarEnv))
  assert.throws(() => buildAssessmentMessage({...input,calendarUrl:'https://api.leadconnectorhq.com/widget/booking/OtherCal'},calendarEnv), /Calendar not configured/)
})
test('lost response and server errors stay uncertain; only explicit throttle can retry', () => {
  assert.equal(classifyMailError(new Error('timeout')).status,'uncertain')
  assert.equal(classifyMailError({$metadata:{httpStatusCode:503}}).status,'uncertain')
  assert.equal(classifyMailError({name:'TooManyRequestsException',$metadata:{httpStatusCode:429}}).status,'retryable')
  assert.equal(classifyMailError({$metadata:{httpStatusCode:400}}).status,'failed')
})
