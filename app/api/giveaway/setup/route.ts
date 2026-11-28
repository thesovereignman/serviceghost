import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { giveawayDb } from '@/lib/giveaway/database'
import { safeSecretEqual } from '@/lib/giveaway/security'
import { checkGhlConnection, GIVEAWAY_DESTINATION, RecipientReadPending, sendOwnerReadinessEmail } from '@/lib/giveaway/ghl'
import { launchDraft } from '@/lib/giveaway/launch-draft'
import { saveConfig } from '@/lib/giveaway/store'
import { CAMPAIGN_ID, type Campaign } from '@/lib/giveaway/model'

export const dynamic = 'force-dynamic'
export const maxDuration = 60
const headers = { 'Cache-Control': 'no-store' }
function authorized(request: Request) {
  return safeSecretEqual(request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? null, process.env.CRON_SECRET)
}

// Scoped operator launch setup. Fixed migration, founder-approved configuration
// and two fixed owner test emails only. No caller SQL, recipients or draw controls.
export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ error: 'Unauthorized' }, { status: 401, headers })
  const body = await request.json().catch(() => null)
  try {
    if (body?.action === 'configure-approved-golden-ticket-2026-10') {
      await saveConfig(launchDraft)
      return Response.json({configured:true,phase:'draft'}, {headers})
    }
    if (body?.action === 'test-owner-email' && ['receipt','result'].includes(body.kind)) {
      const kind = body.kind as 'receipt'|'result'
      const eventKind = `readiness_${kind}`
      if (!await checkGhlConnection()) throw new Error('Unexpected giveaway sender location')
      const claimed = await giveawayDb().begin(async tx => {
        await tx`select pg_advisory_xact_lock(hashtext('sg-giveaway-owner-test'))`
        const [existing] = await tx`select id,detail from giveaway_events where campaign_id=${CAMPAIGN_ID} and kind=${eventKind} and detail->>'locationId'=${GIVEAWAY_DESTINATION.locationId} and detail->>'companyId'=${GIVEAWAY_DESTINATION.companyId}`
        if (existing?.detail?.state === 'verification_pending') {
          await tx`update giveaway_events set detail=jsonb_set(detail,'{state}','"attempted"') where id=${existing.id}`
          return {id:existing.id}
        }
        if (existing) return {existing:existing.detail}
        const [event] = await tx`insert into giveaway_events(campaign_id,kind,detail) values(${CAMPAIGN_ID},${eventKind},${tx.json({state:'attempted',...GIVEAWAY_DESTINATION})}) returning id`
        return {id:event.id}
      })
      if ('existing' in claimed) return Response.json({alreadyAttempted:true,result:claimed.existing},{headers})
      // Attempt is durably recorded before POST. An ambiguous send is never auto-retried.
      const result = await sendOwnerReadinessEmail(kind).catch(async error => {
        if (error instanceof RecipientReadPending)
          await giveawayDb()`update giveaway_events set detail=jsonb_set(detail,'{state}','"verification_pending"') where id=${claimed.id}`
        throw error
      })
      await giveawayDb()`update giveaway_events set detail=${giveawayDb().json({state:'accepted',...result})} where id=${claimed.id}`
      return Response.json({accepted:true,...result},{headers})
    }
    if (body?.action === 'activate-approved-golden-ticket-2026-10' && body.deliveryVerified === true) {
      if (!await checkGhlConnection() || (process.env.GIVEAWAY_TOKEN_SECRET?.length ?? 0)<32) throw new Error('Runtime prerequisites incomplete')
      await giveawayDb().begin(async tx => {
        const [current] = await tx<Campaign[]>`select * from giveaway_campaigns where id=${CAMPAIGN_ID} for update`
        if (!current || !['draft','open'].includes(current.phase)) throw new Error('Not in launch state')
        // Keep validation, approval and opening under the same lock used by dashboard saves.
        if (Object.entries(launchDraft).some(([key,value]) => key !== 'messagingTested' && current.config?.[key as keyof typeof launchDraft] !== value)) throw new Error('Approved config differs')
        if (current.phase === 'open') return
        const tests = await tx`select distinct kind from giveaway_events where campaign_id=${CAMPAIGN_ID} and kind in ('readiness_receipt','readiness_result') and detail->>'state'='accepted' and detail->>'locationId'=${GIVEAWAY_DESTINATION.locationId} and detail->>'companyId'=${GIVEAWAY_DESTINATION.companyId} and length(detail->>'messageId')>0`
        const [{now}] = await tx`select clock_timestamp() as now`
        if (tests.length !== 2 || now.getTime() >= Date.parse(launchDraft.endsAt)) throw new Error('Delivery or schedule prerequisites incomplete')
        await tx`update giveaway_campaigns set config=${tx.json({...launchDraft,messagingTested:true})},phase='open' where id=${CAMPAIGN_ID}`
        await tx`insert into giveaway_events(campaign_id,kind,detail) values(${CAMPAIGN_ID},'owner_delivery_verified',${tx.json({channel:'email',operatorConfirmed:true,rulesVersion:launchDraft.rulesVersion,...GIVEAWAY_DESTINATION})})`
        await tx`insert into giveaway_events(campaign_id,kind,detail) values(${CAMPAIGN_ID},'phase_open',${tx.json({rulesVersion:launchDraft.rulesVersion,source:'approved_launch'})})`
      })
      return Response.json({phase:'open',startsAt:launchDraft.startsAt,endsAt:launchDraft.endsAt,smsEnabled:process.env.GIVEAWAY_SMS_ENABLED === 'true'},{headers})
    }
    if (body?.action !== 'initialize-golden-ticket-v1') return Response.json({ error: 'Invalid action' }, { status: 400, headers })
    const migration = await readFile(join(process.cwd(), 'db/migrations/manual_giveaway.sql'), 'utf8')
    await giveawayDb().begin(async tx => {
      await tx`select pg_advisory_xact_lock(hashtext('sg-giveaway-schema-v1'))`
      await tx.unsafe(migration)
    })
    return Response.json({ initialized: true }, { headers })
  } catch {
    return Response.json({ error: 'Campaign setup action failed. Check readiness and audit records before retrying.' }, { status: 503, headers })
  }
}

export async function GET(request: Request) {
  if (!authorized(request)) return Response.json({ error: 'Unauthorized' }, { status: 401, headers })
  try {
    const [campaign] = await giveawayDb()`select phase, config is not null as configured from giveaway_campaigns where id='golden-ticket-v1'`
    const ghl = await checkGhlConnection()
    return Response.json({ database: !!campaign, phase: campaign?.phase, configured: campaign?.configured, receiptSecret: (process.env.GIVEAWAY_TOKEN_SECRET?.length ?? 0) >= 32, ghl }, { headers })
  } catch {
    return Response.json({ error: 'Campaign storage or GHL connection is not ready.' }, { status: 503, headers })
  }
}
