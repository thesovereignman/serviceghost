import 'server-only'
import { claimNotification, contactLinked, dispatchClaimedNotification, notificationOutcome, recoverStaleNotifications, type ClaimedNotification } from './store'
import { receiptToken } from './security'
import type { Entry } from './model'

const API = 'https://services.leadconnectorhq.com'
type GhlContact = { id: string; dnd?: boolean; dndSettings?: { Email?: { status?: string }; SMS?: { status?: string } }; phone?: string; email?: string }
function config() {
  const token = process.env.GHL_PIT_TOKEN
  const location = process.env.GHL_LOCATION_ID
  if (!token || !location) throw new Error('Configure the Service Ghost sales location GHL_PIT_TOKEN and GHL_LOCATION_ID in the production runtime.')
  if (location !== 'NYmYVqVZwVYD1f0hE3Qa') throw new Error('GHL_LOCATION_ID does not match the verified Service Ghost sales location.')
  return { token, location }
}
async function ghl<T>(path: string, init?: RequestInit): Promise<T> {
  const { token } = config()
  const response = await fetch(`${API}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, Version: '2021-07-28', Accept: 'application/json', 'Content-Type': 'application/json', ...(init?.headers ?? {}) }, signal: AbortSignal.timeout(7000) })
  if (!response.ok) throw new Error(`GoHighLevel returned HTTP ${response.status}. Check the API scopes, sender setup and contact record.`)
  return response.json() as Promise<T>
}
async function getContact(entry: Entry): Promise<GhlContact> {
  if (entry.ghl_contact_id) return ghl<{contact:GhlContact}>(`/contacts/${encodeURIComponent(entry.ghl_contact_id)}`).then(r=>r.contact)
  const { location } = config()
  const query = new URLSearchParams({ locationId: location, email: entry.email })
  const existing = await ghl<{contact?:GhlContact; contacts?:GhlContact[]}>(`/contacts/search/duplicate?${query}`)
  let contact = existing.contact ?? existing.contacts?.[0]
  if (!contact) {
    const [firstName, ...rest] = String(entry.name).split(/\s+/)
    const created = await ghl<{contact:GhlContact}>('/contacts/', { method:'POST', body:JSON.stringify({ locationId:location, firstName, lastName:rest.join(' '), name:entry.name, email:entry.email, phone:entry.phone || undefined, companyName:entry.business, source:'Golden Ticket Giveaway' }) })
    contact = created.contact
  }
  if (!contact?.id) throw new Error('GoHighLevel did not return a contact ID.')
  await contactLinked(entry.id, contact.id)
  return contact
}
function optOut(contact: GhlContact, channel: string) {
  return contact.dnd === true || contact.dndSettings?.[channel as 'Email'|'SMS']?.status === 'active'
}
async function deliver(item: ClaimedNotification) {
  const smsDisabled = () => item.channel === 'sms' && process.env.GIVEAWAY_SMS_ENABLED !== 'true'
  if (smsDisabled()) return dispatchClaimedNotification(item, async () => ({outcome:'suppressed',reason:'Giveaway text notifications are disabled.'}))
  const contact = await getContact(item)
  return dispatchClaimedNotification(item, async (entry,c) => {
  if (smsDisabled()) return {outcome:'suppressed',reason:'Giveaway text notifications are disabled.'}
  const channel = item.channel === 'sms' ? 'SMS' : 'Email'
  if (optOut(contact, channel)) return { outcome: 'suppressed' as const, reason: `${channel} is suppressed in GoHighLevel.` }
  const token = receiptToken(entry.id)
  const statusUrl = `${process.env.NEXT_PUBLIC_APP_URL}/giveaway/status/${token}`
  const subject = item.kind === 'receipt' ? 'Your Golden Ticket entry is recorded' : item.kind === 'potential_winner' ? 'Service Ghost giveaway: please verify your potential win' : 'The Golden Ticket giveaway result'
  let message: string
  if (item.kind === 'receipt') message = `Hi ${entry.name},\n\nWe received your entry to the Service Ghost Golden Ticket Giveaway. Your entry reference is ${entry.id.slice(0,8).toUpperCase()}. We will contact you using this email for contest administration. This is not a marketing subscription.\n\nView your private entry receipt: ${statusUrl}\n\nOfficial Rules: ${process.env.NEXT_PUBLIC_APP_URL}/giveaway/rules\n\nService Ghost · ${c.config?.supportEmail ?? 'hello@serviceghost.co'}`
  else if (item.kind === 'potential_winner') message = `Hi ${entry.name},\n\nYour entry was selected in the Service Ghost Golden Ticket drawing, subject to eligibility verification and your acceptance of the prize. Please reply to this email within the period stated in the Official Rules. This is not yet a public winner announcement.\n\nReference: ${entry.id.slice(0,8).toUpperCase()}\n${statusUrl}\n\nService Ghost`
  else message = `The Service Ghost Golden Ticket Giveaway winner is ${c.public_winner}. Thank you for entering. This is the contest result notice; any promotional offer is separate and only sent if you separately opted in.\n\nView the result and your entry receipt: ${statusUrl}\n\nOfficial Rules: ${process.env.NEXT_PUBLIC_APP_URL}/giveaway/rules\n\nService Ghost · ${c.config?.supportEmail ?? 'hello@serviceghost.co'}`
  const payload: Record<string,string> = { type:channel, contactId:contact.id }
  if (channel === 'Email') {
    const escaped=message.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
    payload.subject=subject
    const linked=escaped.replace(/(https:\/\/[^\s<]+)/g,'<a href="$1" rel="noreferrer">$1</a>')
    payload.html=`<div style="font-family:Arial,sans-serif;line-height:1.65;white-space:pre-line">${linked}</div>`
    payload.emailTo=entry.email
  } else { payload.message=message; payload.toNumber=entry.phone }
  const result = await ghl<{messageId?:string; message?:{id?:string}; conversationId?:string}>('/conversations/messages', { method:'POST', body:JSON.stringify(payload) })
  return { outcome:'accepted' as const, providerId:result.messageId ?? result.message?.id ?? result.conversationId ?? null, reason:null }
  })
}
export async function dispatchOutbox(limit=2) {
  let accepted=0, failed=0, suppressed=0
  await recoverStaleNotifications()
  for (let n=0;n<Math.min(2,Math.max(1,limit));n++) {
    const item = await claimNotification()
    if (!item) break
    try {
      const result=await deliver(item)
      if(result?.outcome==='accepted') accepted++
      else if(result?.outcome==='suppressed') suppressed++
      else if(result) failed++
    } catch (error) {
      // A network failure after POST may have been accepted by GHL. Never auto-retry
      // uncertain sends; that can double-notify. Leave an operator-visible outcome.
      const reason=error instanceof Error ? error.message.slice(0,300) : 'Notification failed.'
      await notificationOutcome(item.outbox_id,'uncertain',null,reason,item.attempts)
      failed++
    }
  }
  return { accepted, failed, suppressed }
}
export function ghlConfigured() { try { config(); return true } catch { return false } }

export async function checkGhlConnection() {
  const { location } = config()
  const result = await ghl<{ location?: { id?: string } }>(`/locations/${encodeURIComponent(location)}`)
  return result.location?.id === location
}

// Owner-only launch diagnostic. Fixed verified contact and destination; never
// accepts a recipient from a request or creates an entry/public winner.
export async function sendOwnerReadinessEmail(kind: 'receipt'|'result') {
  const {contact} = await ghl<{contact:GhlContact}>('/contacts/0Aj0M1J4M8cUUBDukRxs')
  if (contact.email?.toLowerCase() !== 'hello@serviceghost.co' || optOut(contact,'Email')) throw new Error('Owner test recipient is unavailable or opted out.')
  const subject = `[TEST ONLY] Golden Ticket ${kind === 'receipt' ? 'entry confirmation' : 'winner result'} — launch verification`
  const text = kind === 'receipt'
    ? 'This is a TEST ONLY entry-confirmation email from the deployed Golden Ticket application through GoHighLevel. No contest entry has been created. Real entrant emails will confirm receipt and link to their private receipt and Official Rules.'
    : 'This is a TEST ONLY result-notification email from the deployed Golden Ticket application through GoHighLevel. No winner has been drawn or published. Real result emails will name the verified, accepted winner and link to the campaign result.'
  const result = await ghl<{messageId?:string;message?:{id?:string};conversationId?:string}>('/conversations/messages',{method:'POST',body:JSON.stringify({type:'Email',contactId:contact.id,emailTo:'hello@serviceghost.co',subject,html:`<div style="font-family:Arial,sans-serif;line-height:1.65"><h2>TEST ONLY — no real entry or winner</h2><p>${text}</p><p><a href="https://serviceghost.ai/giveaway">Golden Ticket campaign</a></p><p>Service Ghost · hello@serviceghost.co</p></div>`})})
  if (!result.messageId && !result.message?.id) throw new Error('GHL did not return a message identifier; reconcile before another test.')
  return {messageId:result.messageId ?? result.message!.id!,conversationId:result.conversationId ?? null}
}
