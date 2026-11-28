import 'server-only'
import {
  claimNotification,
  contactLinked,
  dispatchClaimedNotification,
  notificationOutcome,
  recoverStaleNotifications,
  type ClaimedNotification,
} from './store'
import { receiptToken } from './security'
import { CAMPAIGN_ID, type Entry } from './model'
import { giveawayDb } from './database'
import { GROWTHOS_COMPANY, GROWTHOS_LOCATION } from '@/lib/analytics/booking/calendar'

const API = 'https://services.leadconnectorhq.com'
export const GIVEAWAY_DESTINATION = { locationId: GROWTHOS_LOCATION, companyId: GROWTHOS_COMPANY }
const OWNER_EMAIL = 'hello@serviceghost.co'
type GhlContact = {
  id: string
  locationId?: string
  dnd?: boolean
  dndSettings?: { Email?: { status?: string }; SMS?: { status?: string } }
  phone?: string
  email?: string
}

export function ghlConfigured() {
  return Boolean(process.env.GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT)
}

async function ghl<T>(path: string, init?: RequestInit): Promise<T> {
  const token = process.env.GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT
  if (!token) throw new Error('GrowthOS giveaway sender is not configured.')
  const response = await fetch(API + path, {
    ...init,
    headers: {
      Authorization: 'Bearer ' + token,
      Version: '2021-07-28',
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) throw new Error('GoHighLevel returned HTTP ' + response.status)
  return response.json() as Promise<T>
}

export async function checkGhlConnection() {
  if (!ghlConfigured()) return false
  const data = await ghl<{ location?: { id?: string; companyId?: string } }>(
    '/locations/' + GROWTHOS_LOCATION,
  )
  return data.location?.id === GROWTHOS_LOCATION && data.location.companyId === GROWTHOS_COMPANY
}

export async function hasScopedSenderReadiness() {
  const [state] = await giveawayDb()`select count(distinct kind)=2 as ready from giveaway_events
    where campaign_id=${CAMPAIGN_ID} and kind in ('readiness_receipt','readiness_result')
    and detail->>'state'='accepted' and detail->>'locationId'=${GROWTHOS_LOCATION} and detail->>'companyId'=${GROWTHOS_COMPANY}
    and length(detail->>'messageId')>0`
  return state?.ready === true
}

function assertRecipient(contact: GhlContact | undefined, email: string): asserts contact is GhlContact {
  if (
    !contact?.id ||
    contact.locationId !== GROWTHOS_LOCATION ||
    contact.email?.trim().toLowerCase() !== email.trim().toLowerCase()
  )
    throw new Error('Giveaway contact does not match this GrowthOS location and recipient.')
}

async function lookupRecipient(email: string) {
  const query = new URLSearchParams({ locationId: GROWTHOS_LOCATION, email })
  const found = await ghl<{ contact?: GhlContact; contacts?: GhlContact[] }>(
    '/contacts/search/duplicate?' + query,
  )
  const matches = found.contacts ?? (found.contact ? [found.contact] : [])
  if (matches.length > 1) throw new Error('Giveaway recipient is ambiguous.')
  if (!matches.length) return null
  const contact = matches[0]
  assertRecipient(contact, email)
  return contact.id
}

async function verifiedContact(id: string, email: string) {
  const { contact } = await ghl<{ contact?: GhlContact }>('/contacts/' + encodeURIComponent(id))
  assertRecipient(contact, email)
  if (contact.id !== id) throw new Error('Giveaway contact ID mismatch.')
  return contact
}

async function getContact(entry: Entry): Promise<GhlContact> {
  let id = await lookupRecipient(entry.email)
  // An old saved ID is never a destination. Existing links require an exact
  // independent match in GrowthOS; conflicting history is left for review.
  if (entry.ghl_contact_id && entry.ghl_contact_id !== id)
    throw new Error('Historical giveaway contact needs reconciliation.')
  if (!id) {
    const [firstName, ...rest] = entry.name.split(/\s+/)
    const { contact } = await ghl<{ contact?: GhlContact }>('/contacts/', {
      method: 'POST',
      body: JSON.stringify({
        locationId: GROWTHOS_LOCATION,
        firstName,
        lastName: rest.join(' '),
        name: entry.name,
        email: entry.email,
        phone: entry.phone || undefined,
        companyName: entry.business,
        source: 'Golden Ticket Giveaway',
      }),
    })
    assertRecipient(contact, entry.email)
    id = contact.id
  }
  const contact = await verifiedContact(id, entry.email)
  if (!entry.ghl_contact_id) await contactLinked(entry.id, contact.id)
  return contact
}

function optOut(contact: GhlContact, channel: 'Email' | 'SMS') {
  const status = contact.dndSettings?.[channel]?.status
  return contact.dnd !== false || (status !== undefined && status.toLowerCase() !== 'inactive')
}

async function deliver(item: ClaimedNotification) {
  const smsDisabled = () => item.channel === 'sms' && process.env.GIVEAWAY_SMS_ENABLED !== 'true'
  if (smsDisabled())
    return dispatchClaimedNotification(item, async () => ({
      outcome: 'suppressed',
      reason: 'Giveaway text notifications are disabled.',
    }))
  const contact = await getContact(item)
  return dispatchClaimedNotification(item, async (entry, c) => {
    if (smsDisabled()) return { outcome: 'suppressed', reason: 'Giveaway text notifications are disabled.' }
    const channel = item.channel === 'sms' ? 'SMS' : 'Email'
    assertRecipient(contact, entry.email)
    if (
      channel === 'SMS' &&
      (!entry.phone || !contact.phone || entry.phone.replace(/\D/g, '') !== contact.phone.replace(/\D/g, ''))
    )
      return { outcome: 'suppressed' as const, reason: 'GrowthOS recipient phone does not match the entry.' }
    if (optOut(contact, channel))
      return { outcome: 'suppressed' as const, reason: `${channel} is suppressed in GoHighLevel.` }
    const token = receiptToken(entry.id)
    const statusUrl = `${process.env.NEXT_PUBLIC_APP_URL}/giveaway/status/${token}`
    const subject =
      item.kind === 'receipt'
        ? 'Your Golden Ticket entry is recorded'
        : item.kind === 'potential_winner'
          ? 'Service Ghost giveaway: please verify your potential win'
          : 'The Golden Ticket giveaway result'
    let message: string
    if (item.kind === 'receipt')
      message = `Hi ${entry.name},\n\nWe received your entry to the Service Ghost Golden Ticket Giveaway. Your entry reference is ${entry.id.slice(0, 8).toUpperCase()}. We will contact you using this email for contest administration. This is not a marketing subscription.\n\nView your private entry receipt: ${statusUrl}\n\nOfficial Rules: ${process.env.NEXT_PUBLIC_APP_URL}/giveaway/rules\n\nService Ghost · ${c.config?.supportEmail ?? 'hello@serviceghost.co'}`
    else if (item.kind === 'potential_winner')
      message = `Hi ${entry.name},\n\nYour entry was selected in the Service Ghost Golden Ticket drawing, subject to eligibility verification and your acceptance of the prize. Please reply to this email within the period stated in the Official Rules. This is not yet a public winner announcement.\n\nReference: ${entry.id.slice(0, 8).toUpperCase()}\n${statusUrl}\n\nService Ghost`
    else
      message = `The Service Ghost Golden Ticket Giveaway winner is ${c.public_winner}. Thank you for entering. This is the contest result notice; any promotional offer is separate and only sent if you separately opted in.\n\nView the result and your entry receipt: ${statusUrl}\n\nOfficial Rules: ${process.env.NEXT_PUBLIC_APP_URL}/giveaway/rules\n\nService Ghost · ${c.config?.supportEmail ?? 'hello@serviceghost.co'}`
    const payload: Record<string, string> = { type: channel, contactId: contact.id }
    if (channel === 'Email') {
      const escaped = message
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
      payload.subject = subject
      const linked = escaped.replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" rel="noreferrer">$1</a>')
      payload.html = `<div style="font-family:Arial,sans-serif;line-height:1.65;white-space:pre-line">${linked}</div>`
      payload.emailTo = entry.email
    } else {
      payload.message = message
      payload.toNumber = entry.phone
    }
    const result = await ghl<{ messageId?: string; message?: { id?: string } }>('/conversations/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    const providerId = result.messageId ?? result.message?.id
    if (!providerId) throw new Error('GoHighLevel did not acknowledge the message.')
    return { outcome: 'accepted' as const, providerId, reason: null }
  })
}
export async function dispatchOutbox(limit = 2) {
  let accepted = 0,
    failed = 0,
    suppressed = 0
  if (!ghlConfigured() || !(await hasScopedSenderReadiness()) || !(await checkGhlConnection()))
    return { accepted, failed, suppressed, paused: true }
  const [campaign] =
    await giveawayDb()`select config->>'messagingTested'='true' and phase<>'draft' as ready from giveaway_campaigns where id=${CAMPAIGN_ID}`
  if (!campaign?.ready) return { accepted, failed, suppressed, paused: true }
  await recoverStaleNotifications()
  for (let n = 0; n < Math.min(2, Math.max(1, limit)); n++) {
    const item = await claimNotification()
    if (!item) break
    try {
      const result = await deliver(item)
      if (result?.outcome === 'accepted') accepted++
      else if (result?.outcome === 'suppressed') suppressed++
      else if (result) failed++
    } catch (error) {
      // A network failure after POST may have been accepted by GHL. Never auto-retry
      // uncertain sends; that can double-notify. Leave an operator-visible outcome.
      const reason = error instanceof Error ? error.message.slice(0, 300) : 'Notification failed.'
      await notificationOutcome(item.outbox_id, 'uncertain', null, reason, item.attempts)
      failed++
    }
  }
  return { accepted, failed, suppressed }
}
// Owner-only launch diagnostic. Fixed verified contact and destination; never
// accepts a recipient from a request or creates an entry/public winner.
export async function sendOwnerReadinessEmail(kind: 'receipt' | 'result') {
  if (!(await checkGhlConnection())) throw new Error('Unexpected giveaway sender location.')
  const id = await lookupRecipient(OWNER_EMAIL)
  if (!id) throw new Error('Owner contact is not present in GrowthOS.')
  const contact = await verifiedContact(id, OWNER_EMAIL)
  if (optOut(contact, 'Email')) throw new Error('Owner receipt recipient is unavailable.')
  const subject = `[TEST ONLY] Golden Ticket ${kind === 'receipt' ? 'entry confirmation' : 'winner result'} — launch verification`
  const text =
    kind === 'receipt'
      ? 'This is a TEST ONLY entry-confirmation email from the deployed Golden Ticket application through GoHighLevel. No contest entry has been created. Real entrant emails will confirm receipt and link to their private receipt and Official Rules.'
      : 'This is a TEST ONLY result-notification email from the deployed Golden Ticket application through GoHighLevel. No winner has been drawn or published. Real result emails will name the verified, accepted winner and link to the campaign result.'
  const result = await ghl<{ messageId?: string; message?: { id?: string }; conversationId?: string }>(
    '/conversations/messages',
    {
      method: 'POST',
      body: JSON.stringify({
        type: 'Email',
        contactId: contact.id,
        emailTo: 'hello@serviceghost.co',
        subject,
        html: `<div style="font-family:Arial,sans-serif;line-height:1.65"><h2>TEST ONLY — no real entry or winner</h2><p>${text}</p><p><a href="https://serviceghost.ai/giveaway">Golden Ticket campaign</a></p><p>Service Ghost · hello@serviceghost.co</p></div>`,
      }),
    },
  )
  if (!result.messageId && !result.message?.id)
    throw new Error('GHL did not return a message identifier; reconcile before another test.')
  return {
    messageId: result.messageId ?? result.message!.id!,
    conversationId: result.conversationId ?? null,
    ...GIVEAWAY_DESTINATION,
  }
}
