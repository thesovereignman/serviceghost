import 'server-only'
import { randomInt, randomUUID } from 'node:crypto'
import type { TransactionSql } from 'postgres'
import { giveawayDb } from './database'
import { ADMIN_NOTICE, approvalGaps, businessKey, CAMPAIGN_ID, campaignSchema, CampaignError, CONSENT_VERSION, EMAIL_CONSENT, entrySchema, isEntryOpen, SMS_CONSENT, type Campaign, type Entry } from './model'
import { hash } from './security'
import { GROWTHOS_LOCATION } from '@/lib/analytics/booking/calendar'

type Transaction = TransactionSql
export type GiveawaySender = 'growthos' | 'original'
export type ClaimedNotification = Entry & { sender:GiveawaySender; outbox_id:string; entry_id:string; kind:'receipt'|'potential_winner'|'result'; channel:'email'|'sms'; attempts:number }
export type NotificationResult = { outcome:'accepted'|'suppressed'|'uncertain'|'failed'|'deferred'; providerId?:string|null; reason?:string|null }
type OutboxClaim = { id:string; entry_id:string; kind:ClaimedNotification['kind']; channel:ClaimedNotification['channel']; state:string; attempts:number; expired?:boolean }

function suppressionReason(item: Pick<OutboxClaim,'kind'|'channel'>, entry: Entry, c: Campaign) {
  if (item.kind === 'potential_winner' && (c.phase !== 'drawn' || c.winner_id !== entry.id)) return 'Potential winner notice is no longer current.'
  if (item.kind === 'result' && c.phase !== 'published') return 'Result has not been published.'
  if (item.channel === 'sms' && (!entry.admin_sms_consent || !entry.phone)) return 'Contest administration text consent is withdrawn or missing.'
  return null
}

async function recordOutcome(tx: Transaction, row: OutboxClaim, result: NotificationResult) {
  const deferred = result.outcome === 'deferred'
  const [updated] = await tx`update giveaway_outbox set state=${deferred ? 'pending' : result.outcome},
    available_at=case when ${deferred} then now()+interval '15 minutes' else available_at end,
    provider_id=${result.providerId ?? null},last_error=${result.reason ?? null},claimed_at=null
    where id=${row.id} and state='processing' and attempts=${row.attempts} returning id`
  if (!updated) throw new CampaignError('Notification claim is no longer current.')
  await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) select e.campaign_id,'notification_'||${result.outcome},e.id,
    ${tx.json({outboxId:row.id,kind:row.kind,channel:row.channel,attempt:row.attempts,providerId:result.providerId ?? null,reason:result.reason ?? null})}
    from giveaway_entries e where e.id=${row.entry_id}`
}

async function suppressPendingInvitations(tx: Transaction, entryId?: string) {
  const rows = await tx`update giveaway_outbox o set state='suppressed',last_error='Potential winner notice is no longer current.'
    from giveaway_entries e where e.id=o.entry_id and e.campaign_id=${CAMPAIGN_ID}
    and o.kind='potential_winner' and o.state='pending' and (${entryId ?? null}::uuid is null or e.id=${entryId ?? null}) returning o.id,o.entry_id`
  for (const row of rows) await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail)
    values(${CAMPAIGN_ID},'notification_suppressed',${row.entry_id},${tx.json({outboxId:row.id,reason:'Potential winner notice is no longer current.'})})`
}

export async function campaign(): Promise<Campaign> {
  const [row] = await giveawayDb()<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID}`
  if (!row) throw new Error('Campaign migration is missing')
  return row
}
export async function publicCampaign() {
  try { return await campaign() } catch { return null }
}
export async function rateLimit(key: string) {
  const [row] = await giveawayDb()`insert into giveaway_rate_limits(key) values(${key}) on conflict(key) do update set
    attempts=case when giveaway_rate_limits.window_start < now()-interval '1 hour' then 1 else giveaway_rate_limits.attempts+1 end,
    window_start=case when giveaway_rate_limits.window_start < now()-interval '1 hour' then now() else giveaway_rate_limits.window_start end returning attempts`
  if (row.attempts > 10) throw new CampaignError('Too many attempts. Please try again in an hour.')
}
export async function submitEntry(input: unknown): Promise<string | null> {
  const data = entrySchema.parse(input)
  return giveawayDb().begin(async tx => {
    // Shared campaign lock serializes entry, closing, pool freezing and publication.
    const [c] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
    const [{ now }] = await tx`select clock_timestamp() as now`
    if (!c || !isEntryOpen(c, now)) throw new CampaignError('Entries are not open at this time.')
    if (data.rulesVersion !== c.config!.rulesVersion) throw new CampaignError('The rules have changed. Refresh the page before entering.')
    const existing = await tx`select id from giveaway_entries where campaign_id=${CAMPAIGN_ID} and email=${data.email}`
    // Never disclose someone else's private receipt or replace their consent on a duplicate.
    if (existing.length) return null
    const [{ count }] = await tx`select count(*)::int as count from giveaway_entries where campaign_id=${CAMPAIGN_ID}`
    if (count >= c.config!.capacity) throw new CampaignError('The entry limit has been reached.')
    const id = randomUUID()
    await tx`insert into giveaway_entries(id,campaign_id,name,email,phone,business,business_type,trade,state,website,business_key,track,challenge,inquiry_method,attribution,source,rules_version,consent_version,consent_text,email_consent,sms_consent,admin_sms_consent)
      values(${id},${CAMPAIGN_ID},${data.name},${data.email},${data.phone},${data.business},${data.businessType},${data.trade},${data.state},${data.website},${businessKey(data.business,data.state)},${data.track},${data.challenge},${data.inquiryMethod},${tx.json(data.attribution)},${data.source},${data.rulesVersion},${CONSENT_VERSION},${tx.json({ email: EMAIL_CONSENT, sms: SMS_CONSENT, administrative: ADMIN_NOTICE, adminSms: data.adminSmsConsent })},${data.emailConsent},${data.smsConsent},${data.adminSmsConsent})`
    await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'entry_received',${id},${tx.json({ rulesVersion: data.rulesVersion, eligibleAttestation: true, rulesAccepted: true, consentVersion: CONSENT_VERSION, senderLocationId:GROWTHOS_LOCATION, senderEnvironment:process.env.VERCEL_ENV ?? 'development' })})`
    await tx`insert into giveaway_outbox(id,entry_id,kind) values(${randomUUID()},${id},'receipt')`
    if(data.adminSmsConsent) await tx`insert into giveaway_outbox(id,entry_id,kind,channel) values(${randomUUID()},${id},'receipt','sms')`
    return id
  })
}
export async function saveConfig(input: unknown) {
  const config = campaignSchema.parse(input)
  await giveawayDb().begin(async tx => {
    const [c] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
    if (!c || c.phase !== 'draft') throw new CampaignError('Terms are locked after opening. Pause the campaign if there is a problem.')
    await tx`update giveaway_campaigns set config=${tx.json(config)} where id=${CAMPAIGN_ID}`
    await tx`insert into giveaway_events(campaign_id,kind,detail) values(${CAMPAIGN_ID},'terms_saved',${tx.json({ rulesHash: hash(config.rulesText), configHash: hash(JSON.stringify(config)) })})`
  })
}
export async function changePhase(action: 'open' | 'pause' | 'freeze' | 'draw', runtimeGaps: string[] = []) {
  await giveawayDb().begin(async tx => {
    const [c] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
    if (!c) throw new CampaignError('Campaign not initialized.')
    const [{ now }] = await tx`select clock_timestamp() as now`
    if (action === 'open') {
      if (!['draft','paused'].includes(c.phase)) throw new CampaignError('Campaign cannot be opened from this state.')
      const gaps = [...approvalGaps(c.config), ...runtimeGaps]
      if (gaps.length) throw new CampaignError(`Still required: ${gaps.join('; ')}`)
      if (Date.parse(c.config!.endsAt) <= now.getTime()) throw new CampaignError('The entry deadline has passed.')
      await tx`update giveaway_campaigns set phase='open' where id=${CAMPAIGN_ID}`
    } else if (action === 'pause') {
      if (c.phase !== 'open') throw new CampaignError('Only an open campaign can be paused.')
      await tx`update giveaway_campaigns set phase='paused' where id=${CAMPAIGN_ID}`
    } else if (action === 'freeze') {
      if (!['open','paused'].includes(c.phase) || !c.config || now.getTime() < Date.parse(c.config.endsAt)) throw new CampaignError('Wait until the published entry deadline before freezing.')
      const rows = await tx<Entry[]>`select * from giveaway_entries where campaign_id=${CAMPAIGN_ID} order by id`
      if (rows.some(e => e.review_state === 'pending')) throw new CampaignError('Review every pending entry before freezing the pool.')
      const pool = rows.filter(e => e.review_state === 'valid').map(e => e.id)
      if (!pool.length) throw new CampaignError('There are no eligible entries to draw from.')
      const poolHash = hash(JSON.stringify({ rulesVersion: c.config.rulesVersion, pool }))
      await tx`update giveaway_campaigns set phase='frozen',pool=${tx.json(pool)},pool_hash=${poolHash} where id=${CAMPAIGN_ID}`
    } else {
      if (c.phase !== 'frozen' || !c.pool?.length || !c.config) throw new CampaignError('Freeze the eligible pool first. Drawing twice is not permitted.')
      if (now.getTime() < Date.parse(c.config.drawAt)) throw new CampaignError('Wait until the published drawing time.')
      const order=[...c.pool]
      for(let i=order.length-1;i>0;i--){const j=randomInt(i+1);[order[i],order[j]]=[order[j],order[i]]}
      const winner=order[0]
      await tx`update giveaway_campaigns set phase='drawn',winner_id=${winner},draw_order=${tx.json(order)},drawn_at=clock_timestamp() where id=${CAMPAIGN_ID}`
      await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'random_selection',${winner},${tx.json({ algorithm: 'node:crypto.randomInt Fisher-Yates', count: c.pool.length, alternateCount:order.length-1, poolHash: c.pool_hash, orderHash:hash(JSON.stringify(order)) })})`
      await tx`insert into giveaway_outbox(id,entry_id,kind) values(${randomUUID()},${winner},'potential_winner') on conflict do nothing`
    }
    await tx`insert into giveaway_events(campaign_id,kind) values(${CAMPAIGN_ID},${action})`
  })
}
export async function reviewEntry(id: string, decision: 'valid' | 'ineligible', reason: string) {
  if (!/^[a-f0-9-]{36}$/.test(id) || !['valid','ineligible'].includes(decision) || reason.trim().length < 5 || reason.length > 2000) throw new CampaignError('A valid entry, decision and review reason are required.')
  await giveawayDb().begin(async tx => {
    const [c] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
    if (!c || !['open','paused'].includes(c.phase)) throw new CampaignError('Reviews are locked once the pool is frozen.')
    const [entry] = await tx<Entry[]>`select * from giveaway_entries where id=${id} and campaign_id=${CAMPAIGN_ID}`
    if (!entry) throw new CampaignError('Entry not found.')
    if (decision === 'valid') {
      const duplicate = await tx`select id from giveaway_entries where campaign_id=${CAMPAIGN_ID} and business_key=${entry.business_key} and review_state='valid' and id<>${id}`
      if (duplicate.length) throw new CampaignError('This business already has an eligible entry. Resolve the duplicate first.')
    }
    await tx`update giveaway_entries set review_state=${decision},review_reason=${reason} where id=${id}`
    await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'review',${id},${tx.json({ decision, reason })})`
  })
}
export async function rejectPotentialWinner(id:string,reason:string) {
  if(!/^[a-f0-9-]{36}$/.test(id)||reason.trim().length<10||reason.length>2000) throw new CampaignError('Record the rules-based verification or decline reason before advancing.')
  await giveawayDb().begin(async tx=>{
    const [c]=await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
    if(!c||c.phase!=='drawn'||c.winner_id!==id||!c.draw_order) throw new CampaignError('This potential winner is no longer current.')
    const index=c.draw_order.indexOf(id)
    const next=index>=0?c.draw_order[index+1]:undefined
    await tx`update giveaway_campaigns set winner_id=${next ?? null} where id=${CAMPAIGN_ID}`
    await suppressPendingInvitations(tx, id)
    await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'potential_winner_declined_or_ineligible',${id},${tx.json({reason,advancedToAlternate:next ?? null,orderHash:hash(JSON.stringify(c.draw_order))})})`
    if (next) {
      await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'alternate_selected',${next},${tx.json({position:index+2,orderHash:hash(JSON.stringify(c.draw_order))})})`
      await tx`insert into giveaway_outbox(id,entry_id,kind) values(${randomUUID()},${next},'potential_winner') on conflict do nothing`
    } else {
      await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'alternates_exhausted',${id},${tx.json({reason})})`
    }
  })
}
export async function publishWinner(expectedWinnerId: string, display: string, evidence: string) {
  if (!/^[a-f0-9-]{36}$/.test(expectedWinnerId) || display.trim().length < 3 || display.length > 160 || evidence.trim().length < 10 || evidence.length > 2000) throw new CampaignError('Provide the selected entry, approved public name and verification/acceptance evidence.')
  await giveawayDb().begin(async tx => {
    const [c] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
    if (!c || c.phase !== 'drawn' || !c.winner_id) throw new CampaignError('Draw a potential winner before publishing.')
    if (c.winner_id !== expectedWinnerId) throw new CampaignError('The potential winner changed. Refresh and verify the current entrant.')
    await tx`update giveaway_campaigns set phase='published',public_winner=${display} where id=${CAMPAIGN_ID}`
    await suppressPendingInvitations(tx)
    await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'winner_accepted_and_published',${c.winner_id},${tx.json({ display, evidence })})`
    // Only public acceptance triggers all-entrant result notices. Unique keys prevent repeat sends.
    await tx`insert into giveaway_outbox(id,entry_id,kind) select gen_random_uuid(),id,'result' from giveaway_entries where campaign_id=${CAMPAIGN_ID} on conflict do nothing`
    await tx`insert into giveaway_outbox(id,entry_id,kind,channel) select gen_random_uuid(),id,'result','sms' from giveaway_entries where campaign_id=${CAMPAIGN_ID} and admin_sms_consent=true and phone<>'' on conflict do nothing`
  })
}
export async function claimNotification(senders = { growthos:true, original:true }) {
  return giveawayDb().begin(async tx => {
    const [row] = await tx<ClaimedNotification[]>`
      select o.id as outbox_id,o.entry_id,o.kind,o.channel,o.attempts,e.*,lineage.sender from giveaway_outbox o
      join giveaway_entries e on e.id=o.entry_id join giveaway_campaigns c on c.id=e.campaign_id
      cross join lateral (
        select case
          when count(*)=1 and bool_and(detail->>'senderLocationId'=${GROWTHOS_LOCATION} and detail->>'senderEnvironment'='production') then 'growthos'
          when count(*)=1 and bool_and(not (detail ? 'senderLocationId') and not (detail ? 'senderEnvironment')
            and detail->>'rulesAccepted'='true' and detail->>'rulesVersion'=e.rules_version) then 'original'
        end as sender from giveaway_events
        where entry_id=e.id and campaign_id=e.campaign_id and kind='entry_received'
      ) lineage
      where c.id=${CAMPAIGN_ID} and ((lineage.sender='growthos' and ${senders.growthos}::boolean)
        or (lineage.sender='original' and ${senders.original}::boolean)) and o.state='pending' and o.available_at<=now()
        and (o.kind='receipt' or (o.kind='potential_winner' and c.phase='drawn' and c.winner_id=e.id) or (o.kind='result' and c.phase='published'))
      order by o.created_at,o.id for update of o skip locked limit 1`
    if (!row) return null
    const [claimed] = await tx`update giveaway_outbox set state='processing',attempts=attempts+1,claimed_at=clock_timestamp()
      where id=${row.outbox_id} and state='pending' returning attempts`
    if (!claimed) throw new CampaignError('Notification could not be claimed.')
    return {...row, attempts:claimed.attempts as number}
  })
}
export async function notificationOutcome(id: string, outcome: NotificationResult['outcome'], providerId: string | null, reason: string | null, attempt: number) {
  await giveawayDb().begin(async tx => {
    const [row] = await tx<OutboxClaim[]>`select * from giveaway_outbox where id=${id} for update`
    if (!row || row.state !== 'processing' || row.attempts !== attempt) throw new CampaignError('Notification claim is no longer current.')
    await recordOutcome(tx, row, {outcome,providerId,reason})
  })
}

export async function recoverStaleNotifications() {
  return giveawayDb().begin(async tx => {
    // Longer than the 60-second worker limit. Never automatically resend an uncertain POST.
    const rows = await tx<OutboxClaim[]>`select o.* from giveaway_outbox o join giveaway_entries e on e.id=o.entry_id
      where e.campaign_id=${CAMPAIGN_ID} and o.state='processing' and o.claimed_at<clock_timestamp()-interval '2 minutes'
      for update of o skip locked`
    for (const row of rows) await recordOutcome(tx,row,{outcome:'uncertain',reason:'Worker claim expired. Check the provider conversation before retrying.'})
    return rows.length
  })
}

export async function dispatchClaimedNotification(item: ClaimedNotification, send: (entry: Entry, c: Campaign) => Promise<NotificationResult>): Promise<NotificationResult | null> {
  return giveawayDb().begin(async tx => {
    // Always lock campaign -> entry -> outbox. Hold these locks through the bounded POST
    // and outcome commit so revocation/alternate selection cannot race an authorized send.
    const [c] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for share`
    const [entry] = await tx<Entry[]>`select * from giveaway_entries where id=${item.entry_id} and campaign_id=${CAMPAIGN_ID} for share`
    const [row] = await tx<OutboxClaim[]>`select *,claimed_at<clock_timestamp()-interval '2 minutes' as expired from giveaway_outbox where id=${item.outbox_id} for update`
    if (!c || !entry || !row || row.entry_id !== entry.id || row.state !== 'processing' || row.attempts !== item.attempts) return null
    const reason = suppressionReason(row,entry,c)
    const result: NotificationResult = row.expired
      ? {outcome:'uncertain',reason:'Worker claim expired. Check the provider conversation before retrying.'}
      : reason ? {outcome:'suppressed',reason} : await send(entry,c)
    await recordOutcome(tx,row,result)
    return result
  })
}
export async function retryNotification(id: string, reason: string) {
  if(!/^[a-f0-9-]{36}$/.test(id) || reason.trim().length<10 || reason.length>2000) throw new CampaignError('Record the delivery review before retrying.')
  await giveawayDb().begin(async tx=>{
    const [c]=await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for share`
    const [entry]=await tx<Entry[]>`select e.* from giveaway_entries e join giveaway_outbox o on o.entry_id=e.id where o.id=${id} and e.campaign_id=${CAMPAIGN_ID} for share of e`
    const [row]=await tx<OutboxClaim[]>`select * from giveaway_outbox where id=${id} for update`
    if(!row || !['failed','uncertain'].includes(row.state)) throw new CampaignError('Only failed or uncertain notices may be manually retried.')
    if (!c || !entry) throw new CampaignError('Notification not found.')
    const reasonBlocked = suppressionReason(row,entry,c)
    if (reasonBlocked) throw new CampaignError(reasonBlocked)
    await tx`update giveaway_outbox set state='pending',available_at=now(),last_error=null,claimed_at=null where id=${id}`
    await tx`insert into giveaway_events(campaign_id,kind,entry_id,detail) values(${CAMPAIGN_ID},'notification_manual_retry',${row.entry_id},${tx.json({outboxId:id,reason})})`
  })
}
export async function contactLinked(id: string, contactId: string) {
  await giveawayDb()`update giveaway_entries set ghl_contact_id=${contactId} where id=${id} and (ghl_contact_id is null or ghl_contact_id=${contactId})`
}
export type NotificationRow = { id:string; entry_id:string; kind:string; channel:string; state:string; attempts:number; email:string; last_error:string|null; provider_id:string|null; created_at:Date }
export type AuditRow = { id:number; kind:string; entry_id:string|null; detail:Record<string,unknown>; created_at:Date }
export async function entryById(id: string) {
  const [entry] = await giveawayDb()<Entry[]>`select * from giveaway_entries where id=${id} and campaign_id=${CAMPAIGN_ID}`
  return entry || null
}
export async function revokeMarketing(id: string) {
  await giveawayDb().begin(async tx => {
    await tx`update giveaway_entries set email_consent=false,sms_consent=false where id=${id} and campaign_id=${CAMPAIGN_ID}`
    await tx`insert into giveaway_events(campaign_id,kind,entry_id) values(${CAMPAIGN_ID},'marketing_revoked',${id})`
  })
}
export async function revokeAdminTexts(id: string) {
  await giveawayDb().begin(async tx => {
    const [entry] = await tx`update giveaway_entries set admin_sms_consent=false where id=${id} and campaign_id=${CAMPAIGN_ID} returning id`
    if (!entry) throw new CampaignError('Entry not found.')
    await tx`update giveaway_outbox set state='suppressed',last_error='Contest administration text consent withdrawn.'
      where entry_id=${id} and channel='sms' and state='pending'`
    await tx`insert into giveaway_events(campaign_id,kind,entry_id) values(${CAMPAIGN_ID},'admin_sms_revoked',${id})`
  })
}
export async function dashboard() {
  const db = giveawayDb()
  const [c, entries, outbox, events] = await Promise.all([
    campaign(), db<Entry[]>`select * from giveaway_entries where campaign_id=${CAMPAIGN_ID} order by created_at desc limit 10000`,
    db<NotificationRow[]>`select o.*,e.email from giveaway_outbox o join giveaway_entries e on e.id=o.entry_id where e.campaign_id=${CAMPAIGN_ID} order by o.created_at desc limit 200`,
    db<AuditRow[]>`select id,kind,entry_id,detail,created_at from giveaway_events where campaign_id=${CAMPAIGN_ID} order by id desc limit 100`,
  ])
  return { campaign: c, entries, outbox, events }
}
