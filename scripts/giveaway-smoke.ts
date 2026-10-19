import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { closeGiveawayDb, giveawayDb } from '../lib/giveaway/database'
import { campaignSchema, CAMPAIGN_ID, type EntryInput } from '../lib/giveaway/model'
import { changePhase, dashboard, entryById, publishWinner, rejectPotentialWinner, reviewEntry, saveConfig, submitEntry } from '../lib/giveaway/store'

const base:EntryInput={name:'Golden Ticket Test Entrant',email:'test-entrant@example.test',phone:'+18135550101',business:'Golden Ticket Test Plumbing',businessType:'contractor',trade:'plumbing',state:'California',website:'https://example.test',track:'jobs',challenge:'Testing an isolated validation and conversion challenge.',inquiryMethod:'mixed',attribution:{utm_source:'isolated-test'},emailConsent:false,smsConsent:false,adminSmsConsent:true,eligible:true,rulesAccepted:true,rulesVersion:'TEST-v1',websiteConfirm:'',source:'isolated-test'}
export async function runGiveawaySmoke() {
  // Validate the actual connection selected by giveawayDb, including the pooled override.
  const databaseUrl=process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL
  if(!databaseUrl) throw new Error('Set DATABASE_URL to a throwaway giveaway test database.')
  const url=new URL(databaseUrl)
  if(!/^\/sg_giveaway_test_oct18_[a-z0-9_]+$/.test(url.pathname) || url.hostname!=='127.0.0.1' || url.port!=='55441' || url.search) throw new Error('Refusing to run: effective DATABASE_URL must point to sg_giveaway_test_oct18_* on 127.0.0.1:55441 without connection overrides.')
  await closeGiveawayDb()
  const db=giveawayDb()
  try {
  await db.begin(async tx=>{ await tx.unsafe(await readFile('db/migrations/manual_giveaway.sql','utf8')) })
  await db`delete from giveaway_outbox where entry_id in (select id from giveaway_entries where campaign_id=${CAMPAIGN_ID})`
  await db`delete from giveaway_events where campaign_id=${CAMPAIGN_ID}`
  await db`delete from giveaway_entries where campaign_id=${CAMPAIGN_ID}`
  await db`update giveaway_campaigns set phase='draft',config=null,pool=null,pool_hash=null,winner_id=null,public_winner=null,drawn_at=null,draw_order=null where id=${CAMPAIGN_ID}`
  const now=Date.now()
  const config=campaignSchema.parse({startsAt:new Date(now-60_000).toISOString(),endsAt:new Date(now+60_000).toISOString(),drawAt:new Date(now+120_000).toISOString(),timezone:'UTC',rulesVersion:'TEST-v1',rulesText:'Isolated integration test rules. This synthetic contest exists only in a disposable local database and is not a real promotion. '.repeat(3),eligibility:'Synthetic test businesses only; this configuration is never used on the public site.',prizeTerms:'Synthetic no-value test prize; no goods or services are being offered.',sponsor:'Service Ghost test',supportEmail:'hello@serviceghost.co',capacity:10,rulesApproved:true,fulfillmentApproved:true,messagingTested:true})
  await saveConfig(config)
  await changePhase('open')
  const id=await submitEntry(base)
  assert.ok(id,'valid entry persists')
  assert.equal(await submitEntry(base),null,'duplicate email cannot create another entry')
  const second=await submitEntry({...base,name:'Duplicate Business Tester',email:'second@example.test',adminSmsConsent:false})
  assert.ok(second,'a different entrant can enter')
  await reviewEntry(id,'valid','Synthetic test eligibility verified.')
  await assert.rejects(reviewEntry(second!,'valid','Synthetic duplicate business review.'),/already has an eligible entry/)
  await reviewEntry(second!,'ineligible','Synthetic duplicate business was already entered.')
  const third=await submitEntry({...base,name:'Alternate Test Entrant',email:'third@example.test',business:'Golden Ticket Test Roofing',trade:'roofing',adminSmsConsent:false})
  assert.ok(third,'a distinct business can enter')
  await reviewEntry(third!,'valid','Synthetic second business eligibility verified.')
  await db`update giveaway_campaigns set config=jsonb_set(jsonb_set(config,'{endsAt}',to_jsonb((now()-interval '1 second')::text)),'{drawAt}',to_jsonb((now()-interval '1 second')::text)) where id=${CAMPAIGN_ID}`
  await changePhase('freeze')
  const frozen=await dashboard()
  assert.equal(frozen.campaign.pool?.length,2,'only reviewed eligible businesses enter the frozen draw')
  assert.ok(frozen.campaign.pool_hash,'frozen pool has an audit hash')
  await changePhase('draw')
  const drawn=await dashboard()
  assert.ok(drawn.campaign.winner_id && [id,third].includes(drawn.campaign.winner_id),'the selection belongs to a randomly ordered eligible entry')
  assert.equal(drawn.campaign.draw_order?.[0],drawn.campaign.winner_id,'random order begins with the potential winner')
  assert.equal(drawn.campaign.draw_order?.length,2,'the pool is shuffled once into a winner and alternate order')
  assert.ok(drawn.campaign.drawn_at,'drawing has a server timestamp')
  const first=drawn.campaign.winner_id!
  const alternate=drawn.campaign.draw_order![1]
  await rejectPotentialWinner(first,'Synthetic test: potential winner declined the prize under the test rules.')
  const advanced=await dashboard()
  assert.equal(advanced.campaign.winner_id,alternate,'decline advances to the preselected random alternate, without redrawing')
  const selected=alternate===id?'Golden Ticket Test Entrant':'Alternate Test Entrant'
  await publishWinner(alternate,selected,'Synthetic identity verified and synthetic prize acceptance recorded.')
  const published=await dashboard()
  assert.equal(published.campaign.phase,'published')
  assert.equal(published.campaign.public_winner,selected)
  assert.equal(published.outbox.filter(o=>o.kind==='result'&&o.channel==='email').length,3,'result email queued once for every entrant')
  assert.equal(published.outbox.filter(o=>o.kind==='result'&&o.channel==='sms').length,1,'administrative SMS result requires the separate opt-in')
  assert.equal((await entryById(id))?.email_consent,false,'marketing consent stays off when unchecked')
  assert.ok(published.events.some(e=>e.kind==='random_selection'&&(e.detail as {poolHash?:string}).poolHash===frozen.campaign.pool_hash),'draw audit links to frozen pool hash')
  assert.ok(published.events.some(e=>e.kind==='potential_winner_declined_or_ineligible'),'alternate advance is audited')
  console.log('PASS: entry, duplicate protection, review, consent separation, pool freeze/hash, random alternate order, decline handling, result publication and GHL email/SMS queue. No message was sent.')
  } finally { await closeGiveawayDb() }
}
if(process.argv[1]?.endsWith('/giveaway-smoke.ts')) runGiveawaySmoke().catch(error=>{console.error(error instanceof Error?error.message:'Giveaway smoke test failed.');process.exitCode=1})
