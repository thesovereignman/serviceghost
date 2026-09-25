import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign, createHmac } from 'node:crypto'
import { verifyGhlSignature, parseGhlAppointment, parseSesQueueMessage, verifyReplySignature, limitedRequestText } from './events'
import { isPrivatePlatformPath } from '../platform/private-path'
const env: NodeJS.ProcessEnv = {NODE_ENV:'test',SG_ASSESSMENT_GHL_LOCATION_ID:'sales',SG_ASSESSMENT_GHL_CALENDAR_ID:'growth'}
const appointment = JSON.stringify({type:'AppointmentCreate',locationId:'sales',appointment:{id:'a1',calendarId:'growth',contactId:'c1',dateAdded:'2026-09-25T00:00:00Z'}})
test('GHL raw-body Ed25519 verification rejects tampering and wrong signature', () => {
  const {publicKey,privateKey} = generateKeyPairSync('ed25519'); const key=publicKey.export({type:'spki',format:'pem'}).toString()
  const signature=sign(null,Buffer.from(appointment),privateKey).toString('base64')
  assert.equal(verifyGhlSignature(appointment,signature,key),true)
  assert.equal(verifyGhlSignature(appointment+' ',signature,key),false)
  assert.equal(verifyGhlSignature(appointment,null,key),false)
})
test('booking parser restricts sales location/calendar and never invents case matching', () => {
  assert.equal(parseGhlAppointment(appointment,env).caseId,undefined)
  assert.throws(()=>parseGhlAppointment(appointment,{...env,SG_ASSESSMENT_GHL_LOCATION_ID:'customer'} as NodeJS.ProcessEnv))
  assert.equal(parseGhlAppointment(appointment.replace('AppointmentCreate','AppointmentDelete'),env).type,'booking_cancelled')
})
function ses(kind='Delivery',brand='service-ghost') {return JSON.stringify({Type:'Notification',MessageId:'event1',TopicArn:'arn:aws:sns:us-west-2:195458690489:ses-deliveries',Message:JSON.stringify({eventType:kind,mail:{messageId:'ses-id',timestamp:'2026-09-25T00:00:00Z',tags:{brand:[brand],campaign_id:['sg-business-leak-v1'],outbox_id:['d498aac9-531a-44f3-bae2-0e16e6dbe9be'],case_id:['ef89a192-2526-4fb9-9a65-8a2d152897dc']}},bounce:{bounceType:'Transient'},delivery:{},complaint:{}})})}
test('SES reconciliation keeps message/outbox identity and ignores other brands and transient bounces',()=>{
  assert.equal(parseSesQueueMessage(ses())?.messageId,'ses-id'); assert.equal(parseSesQueueMessage(ses())?.outboxId,'d498aac9-531a-44f3-bae2-0e16e6dbe9be')
  assert.equal(parseSesQueueMessage(ses('Delivery','other').replace('sg-business-leak-v1','other-campaign')),null); assert.equal(parseSesQueueMessage(ses('Bounce')),null)
  assert.throws(()=>parseSesQueueMessage(ses().replace('195458690489','111111111111')))
})
test('malformed events claiming the assessment campaign are retained for review',()=>{
 const change=(kind:string,mutate:(data:Record<string,unknown>)=>void)=>{
  const envelope=JSON.parse(ses(kind));const data=JSON.parse(envelope.Message)
  mutate(data);envelope.Message=JSON.stringify(data);return JSON.stringify(envelope)
 }
 for(const kind of ['Bounce','Complaint','Delivery']){
  assert.throws(()=>parseSesQueueMessage(change(kind,data=>{delete data[kind.toLowerCase()]})))
 }
 assert.throws(()=>parseSesQueueMessage(ses('Delivery','other')))
 assert.throws(()=>parseSesQueueMessage(ses('InventedEvent')))
 assert.throws(()=>parseSesQueueMessage(ses().replace('d498aac9-531a-44f3-bae2-0e16e6dbe9be','invalid-outbox')))
 assert.throws(()=>parseSesQueueMessage(change('Delivery',data=>{data.notificationType='Complaint'})))
 // Shared-topic unrelated messages do not need this campaign's correlation tags.
 const unrelated=change('Delivery',data=>{delete data.delivery})
 assert.equal(parseSesQueueMessage(unrelated.replace('sg-business-leak-v1','another-campaign')),null)
})
test('reply bridge requires fresh signed receipts',()=>{
  const secret='x'.repeat(32),now=Date.now(),timestamp=String(now),raw='{"messageId":"a"}'
  const signature=createHmac('sha256',secret).update(`${timestamp}.${raw}`).digest('hex')
  assert.equal(verifyReplySignature(raw,timestamp,signature,secret,now),true)
  assert.equal(verifyReplySignature(raw,timestamp,signature,secret,now+360000),false)
  assert.equal(verifyReplySignature(raw+' ',timestamp,signature,secret,now),false)
})
test('private result, consent and API paths are excluded from analytics',()=>{
  for (const path of ['/assessment/result/token','/assessment/confirm/token','/assessment/unsubscribe/token','/api/assessment/events/ghl',
    '/email/unsubscribe/token','/email/unsubscribe','/api/email/unsubscribe','/scorecard/0e5c2f1a-6b1d-4b8e-9d7c-3f2a1b0c9d8e']) assert.equal(isPrivatePlatformPath(path),true,path)
  for (const path of ['/assessment','/scorecard/demo','/emailing','/api/emails']) assert.equal(isPrivatePlatformPath(path),false,path)
})
test('private pages are disallowed for crawlers and get the private headers', async()=>{
  const { default: robots } = await import('../../app/robots')
  const rules = robots().rules as { disallow?: string[] }[]
  for (const rule of rules) for (const path of ['/email/unsubscribe/','/api/','/scorecard/']) assert.ok(rule.disallow?.includes(path), path)
  const { default: config } = await import('../../next.config')
  const sources = (await config.headers!()).map((entry) => entry.source)
  for (const source of ['/email/unsubscribe/:path*','/api/email/:path*','/scorecard/:path*']) assert.ok(sources.includes(source), source)
})
test('webhook payload limit applies without Content-Length', async()=>{
  await assert.rejects(limitedRequestText(new Request('https://example.com',{method:'POST',body:'x'.repeat(100)}),50))
})
