import { readFile } from 'node:fs/promises'
import postgres from 'postgres'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { closeGiveawayDb, giveawayDb } from './database'
import { CAMPAIGN_ID, type EntryInput } from './model'
import { campaign, changePhase, claimNotification, dispatchClaimedNotification, entryById, notificationOutcome, publishWinner, recoverStaleNotifications, rejectPotentialWinner, retryNotification, reviewEntry, revokeAdminTexts, revokeMarketing, saveConfig, submitEntry } from './store'
import { checkGhlConnection, dispatchOutbox, GIVEAWAY_DESTINATION } from './ghl'
import { GET, HEAD, POST } from '../../app/api/giveaway/notifications/route'
import { GET as setupGET, POST as setupPOST } from '../../app/api/giveaway/setup/route'
import { launchDraft } from './launch-draft'
import { runGiveawaySmoke } from '../../scripts/giveaway-smoke'

vi.mock('server-only', () => ({}))
// Exercise the real approved fields, but shift the fixture schedule so these
// regressions still run after the one-time campaign's entry deadline.
vi.mock('./launch-draft', async importOriginal => {
  const actual = await importOriginal<typeof import('./launch-draft')>()
  const now = Date.now()
  return { ...actual, launchDraft: { ...actual.launchDraft,
    startsAt: new Date(now - 60000).toISOString(),
    endsAt: new Date(now + 86400000).toISOString(),
    drawAt: new Date(now + 172800000).toISOString(),
  } }
})

// Opt-in integration suite. Never reuse application credentials or a production connection.
const testUrl = process.env.GIVEAWAY_TEST_DATABASE_URL
if (testUrl) {
  const url = new URL(testUrl)
  if (url.hostname !== '127.0.0.1' || url.port !== '55441' || !/^\/sg_giveaway_test_oct18_[a-z0-9_]+$/.test(url.pathname) || url.search) {
    throw new Error('Giveaway tests require sg_giveaway_test_oct18_* on 127.0.0.1:55441 without connection overrides.')
  }
}

describe.skipIf(!testUrl)('giveaway launch regression (isolated PostgreSQL; mocked GHL)', () => {
  const db = () => giveawayDb()
  let posts: Record<string,string>[]
  let contactHook: (() => Promise<void>) | undefined
  let messageHook: (() => Promise<void>) | undefined
  let contactDnd: Record<string,unknown>
  let sparseCandidate = false
  const originalLocation='NYmYVqVZwVYD1f0hE3Qa'
  let originalNotFound=false
  let wrongOriginalAgency=false
  const input: EntryInput = { name:'Test Entrant', email:'one@example.test', phone:'+18135550101', business:'Test Plumbing', businessType:'contractor', trade:'plumbing', state:'California', website:'https://example.test', track:'jobs', challenge:'Synthetic test entry only.', inquiryMethod:'mixed', attribution:{}, emailConsent:true, smsConsent:true, adminSmsConsent:false, eligible:true, rulesAccepted:true, rulesVersion:'TEST-v1', websiteConfirm:'', source:'test' }

  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', testUrl!)
    vi.stubEnv('DATABASE_URL_POOLED', testUrl!)
    vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT', 'mock-only-giveaway-token')
    vi.stubEnv('GIVEAWAY_TOKEN_SECRET', 'mock-only-giveaway-token-secret-32-chars')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://example.test')
    vi.stubEnv('CRON_SECRET', 'mock-only-cron-secret-32-characters')
    await closeGiveawayDb()
    const [identity] = await db()`select current_database() as name,inet_server_port() as port`
    expect(identity.name).toMatch(/^sg_giveaway_test_oct18_/)
    expect(identity.port).toBe(55441)
    await db().unsafe(await readFile('db/migrations/manual_giveaway.sql','utf8'))
  })
  afterAll(async () => { await closeGiveawayDb(); vi.unstubAllEnvs(); vi.unstubAllGlobals() })
  beforeEach(async () => {
    vi.stubEnv('VERCEL_ENV','production')
    vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT','mock-only-giveaway-token')
    vi.stubEnv('GHL_PIT_TOKEN','')
    vi.stubEnv('GHL_LOCATION_ID','')
    originalNotFound=false;wrongOriginalAgency=false;sparseCandidate=false
    vi.stubEnv('GIVEAWAY_SMS_ENABLED', 'true')
    posts=[]; contactHook=undefined; messageHook=undefined; contactDnd={}
    vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      const target=String(url)
      if (!target.startsWith('https://services.leadconnectorhq.com/')) throw new Error('Unexpected fetch; network disabled')
      const old=new Headers(init?.headers).get('Authorization')==='Bearer mock-original'
      const locationId=old?originalLocation:GIVEAWAY_DESTINATION.locationId
      if (target.includes('/locations/')) return Response.json({location:{id:locationId, companyId:old && !wrongOriginalAgency?'4U7OsA9YtQCwdeFkCADe':GIVEAWAY_DESTINATION.companyId}})
      if (target.includes('/contacts/')) {
        await contactHook?.()
        const url = new URL(target)
        const lookup = url.searchParams.get('email') ?? (init?.method==='POST' ? JSON.parse(String(init.body)).email : null)
        if (old && originalNotFound && url.pathname.includes('search/duplicate')) return Response.json({contacts:[]})
        const id = lookup === 'hello@serviceghost.co' ? 'mock-growthos-owner' : lookup ? 'mock-contact-'+lookup.split('@')[0] : decodeURIComponent(url.pathname.split('/').at(-1)!)
        const email = id === 'mock-growthos-owner' ? 'hello@serviceghost.co' : id.replace('mock-contact-','')+'@example.test'
        if (sparseCandidate && lookup) return Response.json({contact:{id}})
        return Response.json({contact:{id,email,phone:input.phone,locationId,dnd:false,...contactDnd}})
      }
      if (target.endsWith('/conversations/messages') && init?.method==='POST') {
        posts.push({...JSON.parse(String(init.body)),fixtureSender:old?'original':'growthos'})
        await messageHook?.()
        return Response.json({messageId:`mock-message-${posts.length}`})
      }
      throw new Error('Unexpected mock request; network disabled')
    }))
    await db()`delete from giveaway_outbox`
    await db()`delete from giveaway_events`
    await db()`delete from giveaway_entries`
    await db()`update giveaway_campaigns set phase='draft',config=null,pool=null,pool_hash=null,winner_id=null,public_winner=null,drawn_at=null,draw_order=null where id=${CAMPAIGN_ID}`
    const now=Date.now()
    await saveConfig({startsAt:new Date(now-60000).toISOString(),endsAt:new Date(now+60000).toISOString(),drawAt:new Date(now+120000).toISOString(),timezone:'UTC',rulesVersion:'TEST-v1',rulesText:'Synthetic isolated test rules. No prize or real promotion exists. '.repeat(6),eligibility:'Synthetic test businesses only.',prizeTerms:'Synthetic no-value prize for tests.',sponsor:'Service Ghost test',supportEmail:'support@example.test',capacity:20,rulesApproved:true,fulfillmentApproved:true,messagingTested:true})
    for (const kind of ['readiness_receipt','readiness_result']) await db()`insert into giveaway_events(campaign_id,kind,detail) values(${CAMPAIGN_ID},${kind},${db().json({state:'accepted',messageId:'mock-readiness',...GIVEAWAY_DESTINATION})})`
    await changePhase('open')
  })

  async function entrant(n=1, adminSmsConsent=false) {
    const id=await submitEntry({...input,email:`entrant-${n}@example.test`,business:`Test business ${n}`,adminSmsConsent})
    if (!id) throw new Error('Fixture entry not created')
    await db()`update giveaway_entries set ghl_contact_id=${'mock-contact-entrant-'+n} where id=${id}`
    return id
  }
  async function draw(count=2) {
    for(let i=1;i<=count;i++) await reviewEntry(await entrant(i),'valid','Synthetic eligibility verified.')
    await db()`delete from giveaway_outbox`
    await db()`update giveaway_campaigns set config=jsonb_set(jsonb_set(config,'{endsAt}',to_jsonb((now()-interval '1 second')::text)),'{drawAt}',to_jsonb((now()-interval '1 second')::text)) where id=${CAMPAIGN_ID}`
    await changePhase('freeze'); await changePhase('draw')
    return (await campaign()).draw_order!
  }
  async function outbox(id:string) { return (await db()`select * from giveaway_outbox where id=${id}`)[0] }
  async function claimed() { const item=await claimNotification(); if(!item) throw new Error('No fixture notice'); return item }
  function deferred() { let resolve!:()=>void; const promise=new Promise<void>(r=>{resolve=r}); return {promise,resolve} }

  it('keeps the existing entry/draw/publication smoke path working on repeated runs', async () => {
    await runGiveawaySmoke(); await runGiveawaySmoke(); expect(posts).toHaveLength(0)
  })
  it('claims the outbox UUID, increments attempts and persists outcomes against that UUID', async () => {
    const id=await entrant(); const item=await claimed()
    expect(item.id).toBe(id); expect(item.outbox_id).not.toBe(id); expect(item.attempts).toBe(1)
    expect(await outbox(item.outbox_id)).toMatchObject({state:'processing',attempts:1})
    await expect(notificationOutcome(id,'accepted','wrong',null,item.attempts)).rejects.toThrow('no longer current')
    await notificationOutcome(item.outbox_id,'accepted','mock-id',null,item.attempts)
    expect(await outbox(item.outbox_id)).toMatchObject({state:'accepted',provider_id:'mock-id',claimed_at:null})
    const [event]=await db()`select * from giveaway_events where kind='notification_accepted'`
    expect(event.detail.outboxId).toBe(item.outbox_id)
    expect(await claimNotification()).toBeNull()
  })
  it('concurrent claims never acquire a notice twice', async () => {
    await entrant(1); await entrant(2); await entrant(3)
    const claims=(await Promise.all(Array.from({length:8},()=>claimNotification()))).filter(x=>x!==null)
    expect(claims).toHaveLength(3); expect(new Set(claims.map(x=>x.outbox_id)).size).toBe(3)
    expect(claims.every(x=>x.attempts===1)).toBe(true)
  })
  it('leaves the queue untouched with only legacy credentials or evidence',async()=>{
    await entrant()
    vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT','')
    vi.stubEnv('GHL_PIT_TOKEN','legacy-do-not-use')
    expect(await dispatchOutbox(1)).toMatchObject({paused:true})
    expect(fetch).not.toHaveBeenCalled()
    vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT','mock-only-giveaway-token')
    await db()`update giveaway_events set detail=detail-'locationId' where kind like 'readiness_%'`
    expect(await dispatchOutbox(1)).toMatchObject({paused:true})
    expect((await db()`select attempts,state from giveaway_outbox`)[0]).toMatchObject({attempts:0,state:'pending'})
    expect(posts).toHaveLength(0)
  })
  it('retains a historical contact linkage without using it as a message destination',async()=>{
    const id=await entrant()
    await db()`update giveaway_entries set ghl_contact_id='legacy-contact-only' where id=${id}`
    expect(await dispatchOutbox(1)).toMatchObject({accepted:0,failed:1})
    expect((await entryById(id))?.ghl_contact_id).toBe('legacy-contact-only')
    expect(vi.mocked(fetch).mock.calls.some(([u])=>String(u).includes('legacy-contact-only'))).toBe(false)
    expect(posts).toHaveLength(0)
  })
  const markOriginal=(id:string)=>db()`update giveaway_events set detail=detail-'senderLocationId'-'senderEnvironment'
    where kind='entry_received' and entry_id=${id}`
  function useOriginalSender() { vi.stubEnv('GHL_LOCATION_ID',originalLocation); vi.stubEnv('GHL_PIT_TOKEN','mock-original') }

  it('keeps an original result deliverable while new entrants wait for their own sender',async()=>{
    const [id]=await draw(1)
    await markOriginal(id)
    await publishWinner(id,'Test Winner','Isolated acceptance proof for the pre-cutover test entrant.')
    vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT','')
    useOriginalSender()
    await dispatchOutbox(2)
    expect(posts.length).toBeGreaterThan(0)
    expect(posts.every(p=>p.fixtureSender==='original' && p.emailTo==='entrant-1@example.test')).toBe(true)
    expect(posts.some(p=>p.subject==='The Golden Ticket giveaway result')).toBe(true)
  })
  it('never delivers a new, preview or ambiguous entry through an available original sender',async()=>{
    await entrant(1)
    vi.stubEnv('VERCEL_ENV','preview')
    await entrant(2)
    const ambiguous=await entrant(3)
    vi.stubEnv('VERCEL_ENV','production')
    await db()`delete from giveaway_events where kind='entry_received' and entry_id=${ambiguous}`
    useOriginalSender()
    vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT','')
    expect((await dispatchOutbox(2)).accepted).toBe(0)
    expect(posts).toHaveLength(0)
    expect((await db()`select state,attempts from giveaway_outbox`).every(r=>r.state==='pending' && r.attempts===0)).toBe(true)
  })
  it('keeps the original entrant pending when the legacy credential reports a mismatched agency',async()=>{
    const id=await entrant(1);await markOriginal(id);useOriginalSender();wrongOriginalAgency=true
    expect((await dispatchOutbox(2)).accepted).toBe(0)
    expect(posts).toHaveLength(0)
    expect((await db()`select state,attempts from giveaway_outbox where entry_id=${id}`)[0]).toMatchObject({state:'pending',attempts:0})
  })
  it('honors the original contact’s DND without crossing senders',async()=>{
    const id=await entrant(1);await markOriginal(id);useOriginalSender();contactDnd={dnd:true}
    expect(await dispatchOutbox(2)).toMatchObject({accepted:0,suppressed:1})
    expect(posts).toHaveLength(0)
  })
  it('can create the original contact for a pre-cutover entrant’s promised receipt only',async()=>{
    const id=await entrant(1)
    await markOriginal(id)
    await db()`update giveaway_entries set ghl_contact_id=null where id=${id}`
    await entrant(2)
    originalNotFound=true;sparseCandidate=true;useOriginalSender();vi.stubEnv('GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT','')
    await dispatchOutbox(2)
    expect(posts).toHaveLength(1)
    expect(posts[0]).toMatchObject({fixtureSender:'original',emailTo:'entrant-1@example.test'})
    const creates=vi.mocked(fetch).mock.calls.filter(([u,i])=>String(u).endsWith('/contacts/') && i?.method==='POST')
    expect(creates).toHaveLength(1)
    expect(JSON.parse(String(creates[0][1]?.body))).toMatchObject({locationId:originalLocation,email:'entrant-1@example.test'})
    expect((await entryById(id))?.ghl_contact_id).toBe('mock-contact-entrant-1')
  })
  it('resolves an ID-only lookup with a full read and honors the documented unset DND defaults',async()=>{
    const id=await entrant(1)
    await db()`update giveaway_entries set ghl_contact_id=null where id=${id}`
    sparseCandidate=true;contactDnd={dnd:undefined}
    expect(await dispatchOutbox(2)).toMatchObject({accepted:1,failed:0})
    const paths=vi.mocked(fetch).mock.calls.map(([u])=>new URL(String(u)).pathname)
    expect(paths).toContain('/contacts/search/duplicate')
    expect(paths).not.toContain('/contacts/')
    expect(paths.indexOf('/contacts/mock-contact-entrant-1')).toBeGreaterThan(paths.indexOf('/contacts/search/duplicate'))
    expect(paths.indexOf('/conversations/messages')).toBeGreaterThan(paths.indexOf('/contacts/mock-contact-entrant-1'))
    expect((await entryById(id))?.ghl_contact_id).toBe('mock-contact-entrant-1')
    await dispatchOutbox(2);expect(posts).toHaveLength(1)
  })
  it('never repeats an acknowledged contact creation whose read-back cannot verify the recipient',async()=>{
    const id=await entrant(1);await markOriginal(id);useOriginalSender()
    await db()`update giveaway_entries set ghl_contact_id=null where id=${id}`
    originalNotFound=true;sparseCandidate=true;contactDnd={locationId:undefined}
    await dispatchOutbox(2);await dispatchOutbox(2)
    expect((await db()`select state from giveaway_outbox`)[0].state).toBe('uncertain')
    expect(vi.mocked(fetch).mock.calls.filter(([u,i])=>String(u).endsWith('/contacts/') && i?.method==='POST')).toHaveLength(1)
    expect((await entryById(id))?.ghl_contact_id).toBeNull()
    expect(posts).toHaveLength(0)
  })
  it.each([
    {locationId:'wrong-location'}, {email:'other@example.test'}, {id:'other-id'},
  ])('never links or messages the wrong full contact after a sparse lookup %j',async wrong=>{
    const id=await entrant(1)
    await db()`update giveaway_entries set ghl_contact_id=null where id=${id}`
    sparseCandidate=true;contactDnd=wrong
    await dispatchOutbox(2)
    expect(posts).toHaveLength(0)
    expect((await entryById(id))?.ghl_contact_id).toBeNull()
    expect(vi.mocked(fetch).mock.calls.some(([u,i])=>String(u).endsWith('/contacts/') && i?.method==='POST')).toBe(false)
  })
  it.each([
    {locationId:undefined}, {dnd:'unknown'}, {dndSettings:{Email:{status:'unknown'}}},
    {dndSettings:{Email:{}}}, {dndSettings:null},
  ])('keeps an incomplete full read pending and sends once after verification recovers %j',async incomplete=>{
    await entrant(1)
    sparseCandidate=true;contactDnd=incomplete
    expect(await dispatchOutbox(2)).toMatchObject({accepted:0,failed:1,suppressed:0})
    expect((await db()`select state,attempts,claimed_at,available_at>now() as deferred from giveaway_outbox`)[0])
      .toMatchObject({state:'pending',attempts:1,claimed_at:null,deferred:true})
    await dispatchOutbox(2);expect(posts).toHaveLength(0)
    contactDnd={dnd:undefined,dndSettings:{Email:{status:'inactive'}}}
    await db()`update giveaway_outbox set available_at=now()`
    expect(await dispatchOutbox(2)).toMatchObject({accepted:1,failed:0})
    await dispatchOutbox(2);expect(posts).toHaveLength(1)
  })
  it('dispatches each receipt once and stores provider acceptance', async () => {
    await entrant(1); await entrant(2)
    expect(await dispatchOutbox(2)).toEqual({accepted:2,failed:0,suppressed:0})
    expect(await dispatchOutbox(2)).toEqual({accepted:0,failed:0,suppressed:0})
    expect(posts).toHaveLength(2); expect(new Set(posts.map(x=>x.emailTo)).size).toBe(2)
    expect((await db()`select state,attempts,provider_id from giveaway_outbox`).every(x=>x.state==='accepted'&&x.attempts===1&&x.provider_id)).toBe(true)
  })
  it.each([undefined,'false','','TRUE','1'])('suppresses already queued SMS without contacting GHL when the flag is %j', async flag => {
    await entrant(1,true); await db()`delete from giveaway_outbox where channel='email'`
    vi.stubEnv('GIVEAWAY_SMS_ENABLED',flag)
    expect(await dispatchOutbox(1)).toEqual({accepted:0,failed:0,suppressed:1})
    expect(vi.mocked(fetch).mock.calls.every(([u])=>String(u).includes('/locations/'))).toBe(true); expect(posts).toHaveLength(0)
    expect((await db()`select state,last_error from giveaway_outbox`)[0]).toMatchObject({state:'suppressed',last_error:'Giveaway text notifications are disabled.'})
  })
  it('continues email delivery while SMS is disabled', async () => {
    await entrant(1,true); vi.stubEnv('GIVEAWAY_SMS_ENABLED','false')
    expect(await dispatchOutbox(2)).toEqual({accepted:1,failed:0,suppressed:1})
    expect(posts).toHaveLength(1); expect(posts[0].type).toBe('Email')
  })
  it('rechecks the SMS switch after contact lookup', async () => {
    await entrant(1,true); await db()`delete from giveaway_outbox where channel='email'`
    contactHook=async()=>{vi.stubEnv('GIVEAWAY_SMS_ENABLED','false')}
    expect(await dispatchOutbox(1)).toEqual({accepted:0,failed:0,suppressed:1})
    expect(posts).toHaveLength(0)
  })
  it('rejects stale publication without publishing or queuing result messages', async () => {
    const [a,b]=await draw()
    await rejectPotentialWinner(a,'Synthetic entrant declined.')
    await expect(publishWinner(a,'Old entrant','Evidence applies to the old entrant.')).rejects.toThrow('changed')
    expect(await campaign()).toMatchObject({phase:'drawn',winner_id:b,public_winner:null})
    expect(await db()`select id from giveaway_outbox where kind='result'`).toHaveLength(0)
    expect(await db()`select id from giveaway_events where kind='winner_accepted_and_published'`).toHaveLength(0)
  })
  it('suppresses the old invitation and only dispatches the current alternate', async () => {
    const [a,b]=await draw()
    await rejectPotentialWinner(a,'Synthetic entrant declined.')
    expect((await db()`select state from giveaway_outbox where entry_id=${a}`)[0].state).toBe('suppressed')
    await dispatchOutbox(2)
    expect(posts).toHaveLength(1); expect(posts[0].emailTo).toBe((await entryById(b))!.email)
  })
  it('rejects an obsolete uncertain invitation retry', async () => {
    const [a]=await draw(); const item=await claimed()
    await notificationOutcome(item.outbox_id,'uncertain',null,'Mock network failure',item.attempts)
    await rejectPotentialWinner(a,'Synthetic entrant declined.')
    await expect(retryNotification(item.outbox_id,'Provider conversation reviewed.')).rejects.toThrow('no longer current')
  })
  it('publication suppresses pending verification invitations', async () => {
    const [a]=await draw()
    await publishWinner(a,'Verified entrant','Identity and acceptance verified.')
    expect((await db()`select state from giveaway_outbox where kind='potential_winner'`)[0].state).toBe('suppressed')
    await dispatchOutbox(2)
    expect(posts).toHaveLength(2); expect(posts.every(x=>x.subject==='The Golden Ticket giveaway result')).toBe(true)
  })
  it('rechecks winner state after contact lookup even for an already claimed invitation', async () => {
    const [a]=await draw(); contactHook=async()=>{contactHook=undefined;await rejectPotentialWinner(a,'Declined during contact lookup.')}
    expect(await dispatchOutbox(1)).toEqual({accepted:0,failed:0,suppressed:1}); expect(posts).toHaveLength(0)
  })
  it.each([1,2])('records exhaustion after all %i candidates decline and prevents publication/redraw', async count => {
    const order=await draw(count)
    for(const id of order) await rejectPotentialWinner(id,'Synthetic candidate declined.')
    expect(await campaign()).toMatchObject({phase:'drawn',winner_id:null})
    expect(await db()`select id from giveaway_events where kind='potential_winner_declined_or_ineligible'`).toHaveLength(count)
    expect(await db()`select id from giveaway_events where kind='alternates_exhausted'`).toHaveLength(1)
    await expect(publishWinner(order[count-1],'Rejected entrant','Old acceptance record.')).rejects.toThrow('Draw a potential winner')
    await expect(changePhase('draw')).rejects.toThrow('Drawing twice')
    expect(await claimNotification()).toBeNull()
  })
  it('recovers expired processing as uncertain, leaves fresh claims alone and fences old workers', async () => {
    await entrant(1); await entrant(2); const stale=await claimed(); const fresh=await claimed()
    await db()`update giveaway_outbox set claimed_at=now()-interval '3 minutes' where id=${stale.outbox_id}`
    expect(await recoverStaleNotifications()).toBe(1)
    expect(await outbox(stale.outbox_id)).toMatchObject({state:'uncertain',claimed_at:null})
    expect((await outbox(fresh.outbox_id)).state).toBe('processing'); expect(await claimNotification()).toBeNull()
    await retryNotification(stale.outbox_id,'Confirmed no message in provider.')
    const next=await claimed(); expect(next.attempts).toBe(2)
    await expect(notificationOutcome(stale.outbox_id,'accepted','old-worker',null,stale.attempts)).rejects.toThrow('no longer current')
    const send=vi.fn(); expect(await dispatchClaimedNotification(stale,send)).toBeNull(); expect(send).not.toHaveBeenCalled()
  })
  it('does not resend after a provider timeout, even on the next cron run', async () => {
    await entrant(); messageHook=async()=>{throw new Error('Mock response lost after provider accepted')}
    expect(await dispatchOutbox(1)).toEqual({accepted:0,failed:1,suppressed:0})
    expect((await db()`select state from giveaway_outbox`)[0].state).toBe('uncertain')
    await dispatchOutbox(1); expect(posts).toHaveLength(1)
  })
  it('marketing unsubscribe preserves contest texts and entry eligibility', async () => {
    const id=await entrant(1,true); await reviewEntry(id,'valid','Synthetic eligibility verified.'); await revokeMarketing(id)
    expect(await entryById(id)).toMatchObject({email_consent:false,sms_consent:false,admin_sms_consent:true,review_state:'valid'})
    await dispatchOutbox(2); expect(posts.some(x=>x.type==='SMS')).toBe(true)
  })
  it('contest text opt-out preserves marketing and suppresses pending SMS only', async () => {
    const id=await entrant(1,true); await revokeAdminTexts(id)
    expect(await entryById(id)).toMatchObject({email_consent:true,sms_consent:true,admin_sms_consent:false})
    expect((await db()`select state from giveaway_outbox where channel='sms'`)[0].state).toBe('suppressed')
    await dispatchOutbox(2); expect(posts).toHaveLength(1); expect(posts[0].type).toBe('Email')
  })
  it('honors text opt-out committed during contact lookup', async () => {
    const id=await entrant(1,true); await db()`delete from giveaway_outbox where channel='email'`
    contactHook=async()=>{await revokeAdminTexts(id)}
    expect(await dispatchOutbox(1)).toEqual({accepted:0,failed:0,suppressed:1}); expect(posts).toHaveLength(0)
  })
  it('serializes a send already in progress before acknowledging text revocation', async () => {
    const id=await entrant(1,true); await db()`delete from giveaway_outbox where channel='email'`
    const entered=deferred(),release=deferred();messageHook=async()=>{entered.resolve();await release.promise}
    const sending=dispatchOutbox(1); await entered.promise
    let revoked=false; const revoking=revokeAdminTexts(id).then(()=>{revoked=true})
    try {
      // Observe PostgreSQL blocking, not a timing-only assertion.
      await vi.waitFor(async()=>{const [row]=await db()`select count(*)::int as count from pg_stat_activity where datname=current_database() and wait_event_type='Lock'`;expect(row.count).toBeGreaterThan(0)})
      expect(revoked).toBe(false)
    } finally {release.resolve();await sending;await revoking}
    expect((await entryById(id))!.admin_sms_consent).toBe(false);expect(posts).toHaveLength(1)
  })
  it.each([{dnd:true},{dnd:true,dndSettings:{SMS:{status:'inactive'}}},
    {dnd:undefined,dndSettings:{SMS:{status:'permanent'}}},{dndSettings:{SMS:{status:'active'}}}])('honors provider SMS suppression %j', async dnd => {
    await entrant(1,true);await db()`delete from giveaway_outbox where channel='email'`;contactDnd=dnd
    expect(await dispatchOutbox(1)).toEqual({accepted:0,failed:0,suppressed:1});expect(posts).toHaveLength(0)
  })
  it('authorizes GET/POST and rejects unauthenticated requests before claiming', async () => {
    await entrant()
    for(const handler of [GET,POST]) {
      expect((await handler(new Request('https://example.test/api/giveaway/notifications'))).status).toBe(401)
      expect((await handler(new Request('https://example.test/api/giveaway/notifications',{headers:{authorization:'Bearer incorrect'}}))).status).toBe(401)
    }
    expect((await HEAD()).status).toBe(405);expect(posts).toHaveLength(0)
    expect((await db()`select attempts from giveaway_outbox`)[0].attempts).toBe(0)
    const response=await GET(new Request('https://example.test/api/giveaway/notifications',{headers:{authorization:`Bearer ${process.env.CRON_SECRET}`}}))
    expect(response.status).toBe(200);expect(response.headers.get('Cache-Control')).toBe('no-store');expect(await response.json()).toMatchObject({accepted:1});expect(posts).toHaveLength(1)
  })
  it('preserves the connection probe export', async () => { expect(await checkGhlConnection()).toBe(true);expect(posts).toHaveLength(0) })

  describe('operator setup route', () => {
    const configureAction = 'configure-approved-golden-ticket-2026-10'
    const activateBody = { action:'activate-approved-golden-ticket-2026-10', deliveryVerified:true }
    function setupRequest(body?:unknown, authorization:string|null=`Bearer ${process.env.CRON_SECRET}`) {
      const headers:Record<string,string> = { 'content-type':'application/json' }
      if(authorization!==null) headers.authorization=authorization
      return new Request('https://example.test/api/giveaway/setup', {method:body===undefined?'GET':'POST',headers,...(body===undefined?{}:{body:JSON.stringify(body)})})
    }
    async function configure() {
      expect((await setupPOST(setupRequest({action:configureAction}))).status).toBe(200)
      expect((await campaign()).config).toEqual(launchDraft)
    }
    async function acceptedOwnerTests() {
      for(const kind of ['receipt','result']) {
        expect((await setupPOST(setupRequest({action:'test-owner-email',kind}))).status).toBe(200)
      }
    }
    async function openingEvents() {
      return db()`select kind,detail from giveaway_events where kind in ('owner_delivery_verified','phase_open') order by kind`
    }
    beforeEach(async () => {
      await db()`update giveaway_campaigns set phase='draft',config=null where id=${CAMPAIGN_ID}`
      await db()`delete from giveaway_events`
    })

    it.each([null,'Bearer incorrect'])('rejects every operator control without valid authorization (%j)', async authorization => {
      for(const body of [undefined,{action:'initialize-golden-ticket-v1'},{action:configureAction},{action:'test-owner-email',kind:'receipt'},{action:'test-owner-email',kind:'result'},activateBody]) {
        const response=await (body===undefined?setupGET:setupPOST)(setupRequest(body,authorization))
        expect(response.status).toBe(401)
        expect(response.headers.get('Cache-Control')).toBe('no-store')
      }
      expect(fetch).not.toHaveBeenCalled()
      expect(await campaign()).toMatchObject({phase:'draft',config:null})
      expect(await db()`select id from giveaway_events`).toHaveLength(0)
    })
    it('returns authorized readiness without changing the campaign or sending', async () => {
      await configure()
      const response=await setupGET(setupRequest())
      expect(response.status).toBe(200)
      expect(response.headers.get('Cache-Control')).toBe('no-store')
      expect(await response.json()).toEqual({database:true,phase:'draft',configured:true,receiptSecret:true,ghl:true})
      expect(posts).toHaveLength(0)
      expect(await openingEvents()).toHaveLength(0)
    })
    it('configures only the fixed draft and rejects unrecognized actions or unverified activation', async () => {
      const response=await setupPOST(setupRequest({action:configureAction,config:{...launchDraft,capacity:1}}))
      expect(response.status).toBe(200)
      expect(await campaign()).toMatchObject({phase:'draft',config:launchDraft})
      for(const body of [{action:'draw'},{action:'test-owner-email',kind:'arbitrary'},{...activateBody,deliveryVerified:false},{...activateBody,deliveryVerified:'true'},{action:activateBody.action}]) {
        expect((await setupPOST(setupRequest(body))).status).toBe(400)
      }
      expect(fetch).not.toHaveBeenCalled()
      expect((await campaign()).phase).toBe('draft')
      expect(await openingEvents()).toHaveLength(0)
    })
    it('opens only matching approved config and records approval and phase exactly once', async () => {
      await configure();await acceptedOwnerTests()
      for(let i=0;i<2;i++) {
        const response=await setupPOST(setupRequest(activateBody))
        expect(response.status).toBe(200)
        expect(await response.json()).toMatchObject({phase:'open',startsAt:launchDraft.startsAt,endsAt:launchDraft.endsAt})
      }
      expect(await campaign()).toMatchObject({phase:'open',config:{...launchDraft,messagingTested:true}})
      expect(await openingEvents()).toEqual([
        {kind:'owner_delivery_verified',detail:{channel:'email',operatorConfirmed:true,rulesVersion:launchDraft.rulesVersion,...GIVEAWAY_DESTINATION}},
        {kind:'phase_open',detail:{rulesVersion:launchDraft.rulesVersion,source:'approved_launch'}},
      ])
      expect(posts).toHaveLength(2)
    })
    it.each(['capacity','rulesText','sponsor','endsAt'] as const)('does not open or overwrite altered approved field %s', async key => {
      await configure();await acceptedOwnerTests()
      const changed={...launchDraft,[key]:key==='capacity'?launchDraft.capacity-1:key==='endsAt'?new Date(Date.parse(launchDraft.endsAt)-1000).toISOString():`${launchDraft[key]} altered`}
      await saveConfig(changed)
      expect((await setupPOST(setupRequest(activateBody))).status).toBe(503)
      expect(await campaign()).toMatchObject({phase:'draft',config:changed})
      expect(await openingEvents()).toHaveLength(0)
      expect(posts).toHaveLength(2)
    })
    it('does not equate an attempted owner message with two accepted tests', async () => {
      await configure()
      expect((await setupPOST(setupRequest(activateBody))).status).toBe(503)
      await setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))
      messageHook=async()=>{throw new Error('Mock ambiguous result send')}
      expect((await setupPOST(setupRequest({action:'test-owner-email',kind:'result'}))).status).toBe(503)
      expect((await setupPOST(setupRequest(activateBody))).status).toBe(503)
      expect(await campaign()).toMatchObject({phase:'draft',config:launchDraft})
      expect(await openingEvents()).toHaveLength(0)
    })
    it.each(['save','activation'] as const)('keeps config, approval events and opening atomic when %s acquires the row lock first', async first => {
      await configure();await acceptedOwnerTests()
      const observer=postgres(testUrl!,{max:1,prepare:false})
      const locked=deferred(),release=deferred()
      // Pause the first writer at its audit INSERT, after its campaign UPDATE.
      // A competing save/activation must wait for that same transaction.
      const holding=db().begin(async tx=>{await tx`lock table giveaway_events in share mode`;locked.resolve();await release.promise})
      let activation:Promise<Response>|undefined
      let saving:Promise<void>|undefined
      let saveError:unknown
      const changed={...launchDraft,capacity:launchDraft.capacity-1}
      const startSave=()=>saveConfig(changed).catch(error=>{saveError=error})
      try {
        await locked.promise
        if(first==='activation') activation=setupPOST(setupRequest(activateBody));else saving=startSave()
        await vi.waitFor(async()=>{
          const waiting=await observer`select query from pg_stat_activity where datname=current_database() and wait_event_type='Lock'`
          expect(waiting.some(row=>row.query.includes('insert into giveaway_events'))).toBe(true)
        },{timeout:2000})
        if(first==='activation') saving=startSave();else activation=setupPOST(setupRequest(activateBody))
        await vi.waitFor(async()=>{
          const waiting=await observer`select query from pg_stat_activity where datname=current_database() and wait_event_type='Lock'`
          expect(waiting.length).toBeGreaterThanOrEqual(2)
          expect(waiting.some(row=>row.query.includes('for update'))).toBe(true)
        },{timeout:2000})
        const [visible]=await observer`select phase,config from giveaway_campaigns where id=${CAMPAIGN_ID}`
        expect(visible).toEqual({phase:'draft',config:launchDraft})
        expect(await observer`select id from giveaway_events where kind in ('owner_delivery_verified','phase_open')`).toHaveLength(0)
      } finally {
        release.resolve()
        await Promise.all([holding,activation,saving])
        await observer.end()
      }
      expect((await activation!).status).toBe(first==='activation'?200:503)
      if(first==='activation') {
        expect(saveError).toBeInstanceOf(Error)
        expect((saveError as Error).message).toContain('locked after opening')
        expect(await campaign()).toMatchObject({phase:'open',config:{...launchDraft,messagingTested:true}})
        expect(await openingEvents()).toHaveLength(2)
      } else {
        expect(saveError).toBeUndefined()
        expect(await campaign()).toMatchObject({phase:'draft',config:changed})
        expect(await openingEvents()).toHaveLength(0)
      }
    },10000)
    it('audits before the fixed TEST ONLY sends and ignores caller recipient overrides', async () => {
      sparseCandidate=true;contactDnd={dnd:undefined}
      for(const kind of ['receipt','result']) {
        messageHook=async()=>{
          const [event]=await db()`select detail from giveaway_events where kind=${`readiness_${kind}`}`
          expect(event.detail).toEqual({state:'attempted',...GIVEAWAY_DESTINATION})
        }
        const response=await setupPOST(setupRequest({action:'test-owner-email',kind,emailTo:'someone@example.test',contactId:'untrusted',subject:'Not a test'}))
        expect(response.status).toBe(200)
        const [event]=await db()`select detail from giveaway_events where kind=${`readiness_${kind}`}`
        expect(event.detail).toMatchObject({state:'accepted',messageId:`mock-message-${posts.length}`})
      }
      expect(posts).toHaveLength(2)
      for(const post of posts) {
        expect(post).toMatchObject({type:'Email',contactId:'mock-growthos-owner',emailTo:'hello@serviceghost.co'})
        expect(post.subject).toMatch(/^\[TEST ONLY\]/)
        expect(post.html).toContain('no real entry or winner')
      }
      expect(posts[0].subject).toContain('entry confirmation');expect(posts[1].subject).toContain('winner result')
      expect(await db()`select id from giveaway_entries`).toHaveLength(0)
      expect(await db()`select id from giveaway_outbox`).toHaveLength(0)
      expect((await campaign()).phase).toBe('draft')
    })
    it('allows only one owner send per kind during concurrent requests and subsequent retries', async () => {
      const entered=deferred(),release=deferred()
      messageHook=async()=>{entered.resolve();await release.promise}
      const first=setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))
      try {
        await entered.promise
        const repeated=await Promise.all(Array.from({length:4},()=>setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))))
        for(const response of repeated) {
          expect(response.status).toBe(200)
          expect(await response.json()).toMatchObject({alreadyAttempted:true,result:{state:'attempted'}})
        }
        expect(posts).toHaveLength(1)
      } finally {release.resolve();await first}
      expect((await first).status).toBe(200)
      const retry=await setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))
      expect(await retry.json()).toMatchObject({alreadyAttempted:true,result:{state:'accepted'}})
      expect(posts).toHaveLength(1)
      expect(await db()`select id from giveaway_events where kind='readiness_receipt'`).toHaveLength(1)
    })
    it('allows a fresh owner verification after an incomplete read, with a single message POST',async()=>{
      sparseCandidate=true;contactDnd={dndSettings:{Email:{status:'unknown'}}}
      const run=()=>setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))
      expect((await run()).status).toBe(503)
      expect((await db()`select detail from giveaway_events where kind='readiness_receipt'`)[0].detail.state).toBe('verification_pending')
      expect(posts).toHaveLength(0)
      contactDnd={dnd:undefined}
      expect((await run()).status).toBe(200)
      await run();expect(posts).toHaveLength(1)
    })
    it('never resends an owner test after an ambiguous provider failure', async () => {
      messageHook=async()=>{throw new Error('Mock response lost after sending')}
      expect((await setupPOST(setupRequest({action:'test-owner-email',kind:'result'}))).status).toBe(503)
      const retry=await setupPOST(setupRequest({action:'test-owner-email',kind:'result'}))
      expect(await retry.json()).toMatchObject({alreadyAttempted:true,result:{state:'attempted'}})
      expect(posts).toHaveLength(1)
      expect(await db()`select id from giveaway_events where kind='readiness_result'`).toHaveLength(1)
    })
    it.each([{email:'different@example.test'},{dnd:true},{dndSettings:{Email:{status:'active'}}}])('refuses the owner send for a mismatched or opted-out contact %j', async contact => {
      contactDnd=contact
      expect((await setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))).status).toBe(503)
      expect(posts).toHaveLength(0)
      const retry=await setupPOST(setupRequest({action:'test-owner-email',kind:'receipt'}))
      expect(await retry.json()).toMatchObject({alreadyAttempted:true,result:{state:'attempted'}})
      expect(posts).toHaveLength(0)
    })
  })
})
