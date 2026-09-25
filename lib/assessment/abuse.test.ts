import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAssessmentIntakeReady, isLocalAssessmentChallengeBypass, verifyAssessmentChallenge } from './abuse'

const now = Date.parse('2026-09-25T12:00:00Z')
const env: NodeJS.ProcessEnv = { NODE_ENV:'production', SG_ASSESSMENT_TURNSTILE_SECRET_KEY:'synthetic-secret', SG_ASSESSMENT_PUBLIC_ORIGIN:'https://serviceghost.ai' }
const valid = { success:true, hostname:'serviceghost.ai', action:'assessment', challenge_ts:new Date(now-10_000).toISOString() }
const fake = (body: unknown): typeof fetch => async () => Response.json(body)

test('challenge verification posts the documented fields once with fixed endpoint and bounded abort', async () => {
  let calls=0
  const request: typeof fetch = async (url,options) => {
    calls++
    assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    assert.equal(options?.method,'POST'); assert.equal(options?.redirect,'error'); assert.equal(options?.cache,'no-store')
    assert.ok(options?.signal instanceof AbortSignal)
    assert.deepEqual(JSON.parse(String(options?.body)),{secret:'synthetic-secret',response:'synthetic-token'})
    return Response.json(valid)
  }
  assert.deepEqual(await verifyAssessmentChallenge('synthetic-token',request,env,now),{ok:true})
  assert.equal(calls,1)
})

test('missing, oversized and unconfigured challenges fail closed without network', async () => {
  let calls=0
  const request: typeof fetch=async()=>{calls++;throw new Error('unexpected')}
  for (const token of [undefined,null,'',' ',{token:'invented'},'x'.repeat(2049)]) assert.equal((await verifyAssessmentChallenge(token,request,env,now)).ok,false)
  assert.equal((await verifyAssessmentChallenge('token',request,{NODE_ENV:'production'},now)).ok,false)
  assert.equal(calls,0)
})

test('expired, replayed, wrong-action and wrong-host challenges are rejected', async () => {
  for (const body of [{success:false,'error-codes':['timeout-or-duplicate']},{...valid,hostname:'other.example'}, {...valid,action:'login'},
    {...valid,challenge_ts:new Date(now-301_000).toISOString()}, {...valid,challenge_ts:new Date(now+60_000).toISOString()}, {...valid,challenge_ts:'invalid'}]) {
    assert.equal((await verifyAssessmentChallenge('token',fake(body),env,now)).ok,false)
  }
})

test('network, bad JSON and oversized verification response fail closed with no retries', async () => {
  for (const request of [async()=>{throw new Error('timeout')}, async()=>new Response('down',{status:503}),async()=>new Response('invalid JSON'),async()=>new Response('x'.repeat(16_385))]) {
    let calls=0
    assert.deepEqual(await verifyAssessmentChallenge('token',async()=>{calls++;return request()},env,now),{ok:false,reason:'unavailable'})
    assert.equal(calls,1)
  }
})

test('production intake needs explicit enablement and complete transactional dependencies', () => {
  const ready:NodeJS.ProcessEnv={...env,SG_ASSESSMENT_INTAKE_ENABLED:'true',SG_ASSESSMENT_EMAIL_ENABLED:'true',ASSESSMENT_CALENDAR_VERIFIED:'true',ASSESSMENT_CALENDAR_URL:'https://api.leadconnectorhq.com/widget/booking/test',SG_ASSESSMENT_GHL_CALENDAR_ID:'test',
    SG_ASSESSMENT_TOKEN_SECRET:'x'.repeat(32),NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY:'synthetic-site',DATABASE_URL:'postgres:///synthetic',
    SG_ASSESSMENT_SES_QUEUE_URL:'https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events',SG_ASSESSMENT_SES_DLQ_URL:'https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events-dlq',
    SG_SENDER_POSTAL_ADDRESS:'100 Synthetic Street, Springfield, ST 00000',SES_REPLY_TO:'replies@simulator.amazonses.com',VERCEL_ENV:'production',
    SG_EMAIL_HASH_SECRET:'synthetic-email-hash-secret-0123456789'}
  assert.equal(isAssessmentIntakeReady(ready),true)
  // P8: a preview build with the queue URLs cannot drain the queue, so it cannot promise the email.
  assert.equal(isAssessmentIntakeReady({...ready,VERCEL_ENV:'preview'}),false)
  assert.equal(isAssessmentIntakeReady({...ready,VERCEL_ENV:'preview',SG_ASSESSMENT_ALLOW_NONPROD_QUEUE:'true'}),true)
  // The teaser is refused without the postal address (C1) and assessment mail without a Reply-To (F4).
  for (const key of ['SG_ASSESSMENT_INTAKE_ENABLED','SG_ASSESSMENT_EMAIL_ENABLED','ASSESSMENT_CALENDAR_URL','ASSESSMENT_CALENDAR_VERIFIED','SG_ASSESSMENT_GHL_CALENDAR_ID','SG_ASSESSMENT_TOKEN_SECRET','NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY','SG_ASSESSMENT_TURNSTILE_SECRET_KEY','DATABASE_URL','SG_ASSESSMENT_SES_QUEUE_URL','SG_ASSESSMENT_SES_DLQ_URL','SG_SENDER_POSTAL_ADDRESS','SES_REPLY_TO','SG_EMAIL_HASH_SECRET']) {
    assert.equal(isAssessmentIntakeReady({...ready,[key]:''}),false,key)
  }
  // D4: the Launch Call calendar never opens the intake, on either allowed host.
  for (const host of ['api.leadconnectorhq.com','link.serviceghost.co']) {
    assert.equal(isAssessmentIntakeReady({...ready,ASSESSMENT_CALENDAR_URL:`https://${host}/widget/booking/eoNaOAb4piFQtpRhoXsi`,SG_ASSESSMENT_GHL_CALENDAR_ID:'eoNaOAb4piFQtpRhoXsi'}),false,host)
  }
  assert.equal(isAssessmentIntakeReady({...ready,SG_ASSESSMENT_GHL_CALENDAR_ID:'another-calendar'}),false)
  assert.equal(isAssessmentIntakeReady({NODE_ENV:'development'}),false)
  assert.equal(isAssessmentIntakeReady({NODE_ENV:'development',SG_ASSESSMENT_INTAKE_ENABLED:'true'}),true)
  assert.equal(isLocalAssessmentChallengeBypass({...env,SG_ASSESSMENT_PUBLIC_ORIGIN:'http://localhost:3000',SG_ASSESSMENT_TURNSTILE_SECRET_KEY:''}),false)
  assert.equal(isLocalAssessmentChallengeBypass({NODE_ENV:'development',SG_ASSESSMENT_PUBLIC_ORIGIN:'http://localhost:3000'}),true)
  assert.equal(isLocalAssessmentChallengeBypass({NODE_ENV:'development',SG_ASSESSMENT_PUBLIC_ORIGIN:'https://serviceghost.ai'}),false)
})
