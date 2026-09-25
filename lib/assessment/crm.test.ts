import test from 'node:test'
import assert from 'node:assert/strict'
import { syncAssessmentContact } from './crm'
const env: NodeJS.ProcessEnv = { NODE_ENV:'test', SG_ASSESSMENT_GHL_SYNC_ENABLED:'true',SG_ASSESSMENT_GHL_EMAIL_DEDUP_VERIFIED:'true',SG_ASSESSMENT_GHL_EMAIL_WORKFLOWS_DISABLED:'true',GHL_PIT_TOKEN:'test-only',GHL_LOCATION_ID:'sales',SG_ASSESSMENT_GHL_LOCATION_ID:'sales' }
const input={caseId:'c1',email:'owner@example.com',name:'Owner'}
test('sales sync stays off until location, dedup and no-email workflows are verified',async()=>{
  let calls=0; const request=(async()=>{calls++;return new Response()}) as typeof fetch
  assert.equal((await syncAssessmentContact(input,request,{} as NodeJS.ProcessEnv)).status,'unavailable'); assert.equal(calls,0)
  assert.equal((await syncAssessmentContact(input,request,{...env,GHL_LOCATION_ID:'customer'} as NodeJS.ProcessEnv)).status,'unavailable'); assert.equal(calls,0)
})
test('CRM only receives email/location; existing tags, phone and name are untouched',async()=>{
  const request=(async(url: unknown,init?: RequestInit)=>{
    assert.equal(url,'https://services.leadconnectorhq.com/contacts/upsert')
    assert.deepEqual(JSON.parse(String(init?.body)),{locationId:'sales',email:'owner@example.com'})
    return Response.json({contact:{id:'contact1',locationId:'sales',email:'owner@example.com'}})
  }) as typeof fetch
  assert.deepEqual(await syncAssessmentContact(input,request,env),{status:'matched',contactId:'contact1',locationId:'sales'})
})
test('ambiguous create and unexpected provider identity are held for reconciliation',async()=>{
  const timeout=(async()=>{throw new Error('timeout')}) as typeof fetch
  assert.equal((await syncAssessmentContact(input,timeout,env)).status,'uncertain')
  const wrong=(async()=>Response.json({contact:{id:'a',locationId:'customer',email:input.email}})) as typeof fetch
  assert.equal((await syncAssessmentContact(input,wrong,env)).status,'uncertain')
})
