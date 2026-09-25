import test from 'node:test'
import assert from 'node:assert/strict'
import { drainAssessmentEvents, processSesQueueMessage, queueHasNoReportedBacklog, QUEUE_BACKLOG_ATTRIBUTES } from './event-drain'
test('events beyond the first batch are processed before mail can be allowed',async()=>{
 const batches=[Array.from({length:10},(_,i)=>i),[10],[]];const processed:number[]=[]
 const result=await drainAssessmentEvents({receive:async()=>batches.shift()!,process:async(m)=>{processed.push(m)}})
 assert.equal(result.drained,true);assert.equal(result.consumed,11);assert.equal(processed.at(-1),10)
})
test('backlog at batch or time limit prevents dispatch',async()=>{
 const full=await drainAssessmentEvents({receive:async()=>[1],process:async()=>{},maxBatches:2})
 assert.equal(full.drained,false)
 let time=0
 const timed=await drainAssessmentEvents({receive:async()=>[1],process:async()=>{time+=20},budgetMs:10,now:()=>time})
 assert.equal(timed.drained,false)
})
test('failed persistence or deletion never reports an empty queue',async()=>{
 for (const failure of ['parse','persist','delete']) {
  const batches=[[1,2],[]];const acknowledged:number[]=[]
  const result=await drainAssessmentEvents({receive:async()=>batches.shift()!,process:async(message)=>{
   if(message===1)throw new Error(failure)
   acknowledged.push(message)
  }})
  assert.deepEqual(acknowledged,[2]);assert.deepEqual(result,{consumed:1,ignored:0,failures:1,drained:false})
 }
})
test('a receive failure returns a closed dispatch gate instead of aborting unrelated work',async()=>{
 const result=await drainAssessmentEvents({receive:async()=>{throw new Error('SQS unavailable')},process:async()=>{assert.fail('No message')}})
 assert.deepEqual(result,{consumed:0,ignored:0,failures:1,drained:false})
})
test('a receive that ignores cancellation cannot overrun the worker budget',async()=>{
 let signal:AbortSignal|undefined
 const result=await drainAssessmentEvents({receive:async(receiveSignal)=>{signal=receiveSignal;return new Promise<unknown[]>(()=>{})},process:async()=>{},budgetMs:20})
 assert.equal(result.drained,false);assert.equal(result.failures,1);assert.equal(signal?.aborted,true)
})
test('a hung persistence operation cannot delete after its deadline or hide another suppression',async()=>{
 const batches=[[1,2],[]];const deleted:number[]=[]
 let finishPersistence:()=>void=()=>{}
 const persistence=new Promise<void>(resolve=>{finishPersistence=resolve})
 const result=await drainAssessmentEvents({receive:async()=>batches.shift()!,process:async(message,signal)=>{
  if(message===1)await persistence
  signal.throwIfAborted()
  deleted.push(message)
 },operationMs:20,budgetMs:1000})
 finishPersistence()
 await Promise.resolve()
 assert.deepEqual(deleted,[2]);assert.deepEqual(result,{consumed:1,ignored:0,failures:1,drained:false})
})
test('an empty receive at or after the budget deadline is insufficient',async()=>{
 let time=0
 const result=await drainAssessmentEvents({receive:async()=>{time=10;return []},process:async()=>{},now:()=>time,budgetMs:10})
 assert.equal(result.drained,false)
})
test('hidden or dead-letter backlog and failed confirmation keep dispatch closed',async()=>{
 for (const confirmEmpty of [async()=>false,async()=>{throw new Error('Attributes unavailable')}]) {
  const result=await drainAssessmentEvents({receive:async()=>[],process:async()=>{},confirmEmpty})
  assert.equal(result.drained,false)
 }
 const clean=await drainAssessmentEvents({receive:async()=>[],process:async()=>{},confirmEmpty:async()=>true})
 assert.equal(clean.drained,true)
})
test('every queue count must explicitly report zero; missing attributes are not empty',()=>{
 const empty=Object.fromEntries(QUEUE_BACKLOG_ATTRIBUTES.map(name=>[name,'0']))
 assert.equal(queueHasNoReportedBacklog(empty),true)
 assert.equal(queueHasNoReportedBacklog(undefined),false)
 for(const name of QUEUE_BACKLOG_ATTRIBUTES){
  assert.equal(queueHasNoReportedBacklog({...empty,[name]:'1'}),false)
  assert.equal(queueHasNoReportedBacklog({...empty,[name]:undefined}),false)
  assert.equal(queueHasNoReportedBacklog({...empty,[name]:'NaN'}),false)
 }
})

// P7: only Service Ghost events gate dispatch; a bounded staleness rule replaces the approximate counts.
test('other brands\' messages are acknowledged and never close the gate, even when their delete fails',async()=>{
 const batches=[['ours','foreign','foreign-undeleted'],[]]
 const result=await drainAssessmentEvents({receive:async()=>batches.shift()!,process:async(m)=>m==='ours'?'event':m==='foreign'?'ignored':'ignored_undeleted',confirmEmpty:async()=>true})
 assert.deepEqual(result,{consumed:1,ignored:2,failures:0,drained:true,basis:'empty_receive'})
})
test('a steady stream of foreign traffic cannot starve dispatch once the drain has caught up (bounded staleness)',async()=>{
 const time=1_000_000
 const fresh=()=>Array.from({length:10},()=>({sent:time-5_000}))
 const result=await drainAssessmentEvents<{sent:number|null}>({receive:async()=>fresh(),sentAt:(m)=>m.sent,process:async()=>'ignored',confirmEmpty:async()=>true,now:()=>time,maxBatches:3})
 assert.deepEqual(result,{consumed:0,ignored:30,failures:0,drained:true,basis:'caught_up'})
})
test('a backlog older than the staleness bound, or of unknown age, keeps dispatch closed',async()=>{
 const time=1_000_000
 for (const sent of [time-121_000,null]) {
  const result=await drainAssessmentEvents<{sent:number|null}>({receive:async()=>[{sent}],sentAt:(m)=>m.sent,process:async()=>'ignored',confirmEmpty:async()=>true,now:()=>time,maxBatches:2})
  assert.equal(result.drained,false)
 }
 const noClock=await drainAssessmentEvents({receive:async()=>[1],process:async()=>'ignored',confirmEmpty:async()=>true,maxBatches:2})
 assert.equal(noClock.drained,false,'without SentTimestamp only an empty receive opens the gate')
})
test('caught up still needs every Service Ghost event applied and an empty dead-letter queue',async()=>{
 const time=1_000_000
 const failed=await drainAssessmentEvents<{sent:number,fail:boolean}>({receive:async()=>[{sent:time,fail:true}],sentAt:(m)=>m.sent,process:async(m)=>{if(m.fail)throw new Error('persist');return 'event'},confirmEmpty:async()=>true,now:()=>time,maxBatches:2})
 assert.equal(failed.drained,false)
 const deadLetters=await drainAssessmentEvents<{sent:number}>({receive:async()=>[{sent:time}],sentAt:(m)=>m.sent,process:async()=>'event',confirmEmpty:async()=>false,now:()=>time,maxBatches:2})
 assert.equal(deadLetters.drained,false)
})

const TOPIC='arn:aws:sns:us-west-2:195458690489:ses-bounces'
const envelope=(message:unknown)=>JSON.stringify({Type:'Notification',MessageId:'sns-1',TopicArn:TOPIC,Message:typeof message==='string'?message:JSON.stringify(message)})
const leadBounce=(bounce:Record<string,unknown>={bounceType:'Permanent'})=>envelope({eventType:'Bounce',mail:{messageId:'ses-1',timestamp:'2026-09-25T00:00:00Z',destination:['bounce@simulator.amazonses.com'],tags:{campaign_id:['sg-lead-confirmation'],brand:['service-ghost'],stream:['tx'],lead_id:['5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11']}},bounce})
function harness(options:{deleteFails?:boolean,review?:boolean}={}){
 const calls={record:0,consume:0,acknowledged:0}
 return {calls,deps:{signal:new AbortController().signal,
  record:async()=>{calls.record++},
  consume:async()=>{calls.consume++;return {status:options.review?'review':'processed'}},
  acknowledge:async()=>{if(options.deleteFails)throw new Error('delete');calls.acknowledged++}}}
}
test('P6: non-SES and foreign messages are acknowledged and ignored, never dead-lettered',async()=>{
 for (const Body of [undefined,'','garbage',envelope('plain text from another app'),envelope({eventType:'Bounce',mail:{messageId:'x',timestamp:'2026-09-25T00:00:00Z',tags:{brand:['creator-nomad']}},bounce:{bounceType:'Permanent'}})]) {
  const {calls,deps}=harness()
  assert.equal(await processSesQueueMessage({Body},deps),'ignored')
  assert.deepEqual(calls,{record:0,consume:0,acknowledged:1})
 }
 const {calls,deps}=harness({deleteFails:true})
 assert.equal(await processSesQueueMessage({Body:'garbage'},deps),'ignored_undeleted')
 assert.equal(calls.record,0)
})
test('P6: a Service Ghost event is recorded before it is acknowledged; a malformed one stays in the queue',async()=>{
 const ok=harness()
 assert.equal(await processSesQueueMessage({Body:leadBounce()},ok.deps),'event')
 assert.deepEqual(ok.calls,{record:1,consume:0,acknowledged:1})
 const malformed=harness()
 await assert.rejects(processSesQueueMessage({Body:leadBounce({})},malformed.deps))
 await assert.rejects(processSesQueueMessage({Body:leadBounce().slice(0,-30)},malformed.deps),/Malformed Service Ghost event/)
 assert.deepEqual(malformed.calls,{record:0,consume:0,acknowledged:0})
 const failedDelete=harness({deleteFails:true})
 await assert.rejects(processSesQueueMessage({Body:leadBounce()},failedDelete.deps),/delete/)
})
test('an assessment event needing review is not acknowledged',async()=>{
 const body=envelope({eventType:'Delivery',mail:{messageId:'ses-2',timestamp:'2026-09-25T00:00:00Z',tags:{campaign_id:['sg-business-leak-v1'],brand:['service-ghost'],outbox_id:['d498aac9-531a-44f3-bae2-0e16e6dbe9be'],case_id:['ef89a192-2526-4fb9-9a65-8a2d152897dc']}},delivery:{}})
 const review=harness({review:true})
 await assert.rejects(processSesQueueMessage({Body:body},review.deps),/requires review/)
 assert.deepEqual(review.calls,{record:1,consume:1,acknowledged:0})
})
