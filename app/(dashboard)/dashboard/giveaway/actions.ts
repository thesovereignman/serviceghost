'use server'

import { isAuthenticated } from '@/lib/auth/password'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { campaignSchema, CampaignError } from '@/lib/giveaway/model'
import { changePhase, publishWinner, rejectPotentialWinner, retryNotification, reviewEntry, saveConfig } from '@/lib/giveaway/store'
import { dispatchOutbox } from '@/lib/giveaway/ghl'
import { checkGhlConnection, hasScopedSenderReadiness } from '@/lib/giveaway/ghl'

async function requireOwner() { if (!await isAuthenticated()) redirect('/login') }
const value = (f: FormData, key: string) => String(f.get(key) ?? '').trim()
export async function saveCampaignAction(f: FormData): Promise<void> {
  await requireOwner()
  let failure: string | null = null
  try {
    const config = campaignSchema.parse({
      startsAt: new Date(`${value(f,'startsAt')}Z`).toISOString(), endsAt: new Date(`${value(f,'endsAt')}Z`).toISOString(), drawAt: new Date(`${value(f,'drawAt')}Z`).toISOString(), timezone: value(f,'timezone'),
      rulesVersion: value(f,'rulesVersion'), rulesText: value(f,'rulesText'), eligibility: value(f,'eligibility'), prizeTerms: value(f,'prizeTerms'), sponsor: value(f,'sponsor'), supportEmail: value(f,'supportEmail'), capacity: Number(value(f,'capacity')),
      rulesApproved: f.get('rulesApproved') === 'on', fulfillmentApproved: f.get('fulfillmentApproved') === 'on', messagingTested: f.get('messagingTested') === 'on',
    })
    await saveConfig(config)
    revalidatePath('/dashboard/giveaway'); revalidatePath('/giveaway'); revalidatePath('/giveaway/rules')
  } catch (e) { failure=e instanceof CampaignError ? e.message : 'Check every required field and date.' }
  if(failure) redirect(`/dashboard/giveaway?error=${encodeURIComponent(failure)}`)
  redirect('/dashboard/giveaway?updated=1')
}
export async function campaignControlAction(f: FormData) {
  await requireOwner()
  try { const action=value(f,'action') as 'open'|'pause'|'freeze'|'draw'; const gaps=action==='open' ? [...((!await checkGhlConnection() || !await hasScopedSenderReadiness())?['Verify the GrowthOS Service Ghost giveaway sender and both owner test receipts']:[]),(!process.env.GIVEAWAY_TOKEN_SECRET || process.env.GIVEAWAY_TOKEN_SECRET.length<32?'Stable 32+ character receipt-token secret':''),(!process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://')?'HTTPS production site URL':'')].filter(Boolean) : []; await changePhase(action,gaps); revalidatePath('/dashboard/giveaway'); revalidatePath('/giveaway'); revalidatePath('/giveaway/rules') }
  catch (e) { redirect(`/dashboard/giveaway?error=${encodeURIComponent(e instanceof Error ? e.message : 'Action failed')}`) }
  redirect('/dashboard/giveaway?updated=1')
}
export async function reviewAction(f: FormData) {
  await requireOwner()
  try { await reviewEntry(value(f,'id'), value(f,'decision') as 'valid'|'ineligible', value(f,'reason')); revalidatePath('/dashboard/giveaway') }
  catch (e) { redirect(`/dashboard/giveaway?error=${encodeURIComponent(e instanceof Error ? e.message : 'Review failed')}`) }
  redirect('/dashboard/giveaway?updated=1')
}
export async function publishAction(f: FormData) {
  await requireOwner()
  try { await publishWinner(value(f,'id'), value(f,'display'), value(f,'evidence')); revalidatePath('/dashboard/giveaway'); revalidatePath('/giveaway') }
  catch (e) { redirect(`/dashboard/giveaway?error=${encodeURIComponent(e instanceof Error ? e.message : 'Publish failed')}`) }
  redirect('/dashboard/giveaway?published=1')
}
export async function rejectPotentialWinnerAction(f:FormData) {
  await requireOwner()
  try { await rejectPotentialWinner(value(f,'id'),value(f,'reason')); revalidatePath('/dashboard/giveaway') }
  catch(e) { redirect(`/dashboard/giveaway?error=${encodeURIComponent(e instanceof CampaignError?e.message:'Alternate selection failed.')}`) }
  redirect('/dashboard/giveaway?alternate=1')
}
export async function dispatchAction() {
  await requireOwner()
  const result = await dispatchOutbox(2)
  revalidatePath('/dashboard/giveaway')
  redirect(`/dashboard/giveaway?dispatch=${result.accepted}`)
}
export async function retryNotificationAction(f:FormData) {
  await requireOwner()
  const id=value(f,'id'), reason=value(f,'reason')
  try { await retryNotification(id,reason); revalidatePath('/dashboard/giveaway') }
  catch(e) { redirect(`/dashboard/giveaway?error=${encodeURIComponent(e instanceof CampaignError?e.message:'Retry not queued.')}`) }
  redirect('/dashboard/giveaway?retry=1')
}
