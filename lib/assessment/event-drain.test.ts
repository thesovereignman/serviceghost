import test from 'node:test'
import assert from 'node:assert/strict'
import { drainAssessmentEvents, queueHasNoReportedBacklog, QUEUE_BACKLOG_ATTRIBUTES } from './event-drain'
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
  assert.deepEqual(acknowledged,[2]);assert.deepEqual(result,{consumed:1,failures:1,drained:false})
 }
})
test('a receive failure returns a closed dispatch gate instead of aborting unrelated work',async()=>{
 const result=await drainAssessmentEvents({receive:async()=>{throw new Error('SQS unavailable')},process:async()=>{assert.fail('No message')}})
 assert.deepEqual(result,{consumed:0,failures:1,drained:false})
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
 assert.deepEqual(deleted,[2]);assert.deepEqual(result,{consumed:1,failures:1,drained:false})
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
