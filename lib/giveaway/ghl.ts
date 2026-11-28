import 'server-only'
import {
  claimNotification,
  contactLinked,
  dispatchClaimedNotification,
  notificationOutcome,
  recoverStaleNotifications,
  type ClaimedNotification,
  type GiveawaySender,
} from './store'
import { receiptToken } from './security'
import { CAMPAIGN_ID, type Entry } from './model'
import { giveawayDb } from './database'
import { GROWTHOS_COMPANY, GROWTHOS_LOCATION } from '@/lib/analytics/booking/calendar'

const API = 'https://services.leadconnectorhq.com'
export const GIVEAWAY_DESTINATION = { locationId: GROWTHOS_LOCATION, companyId: GROWTHOS_COMPANY }
const ORIGINAL_COMPANY = '4U7OsA9YtQCwdeFkCADe'
const ORIGINAL_LOCATION = 'NYmYVqVZwVYD1f0hE3Qa'
const locationFor = (sender: GiveawaySender) =>
  sender === 'original' ? ORIGINAL_LOCATION : GROWTHOS_LOCATION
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

function originalSenderConfigured() {
  return Boolean(process.env.GHL_PIT_TOKEN) && process.env.GHL_LOCATION_ID === ORIGINAL_LOCATION
}

async function ghl<T>(sender: GiveawaySender, path: string, init?: RequestInit): Promise<T> {
  const token =
    sender === 'growthos'
      ? process.env.GROWTHOS_SERVICEGHOST_GIVEAWAY_PIT
      : originalSenderConfigured()
        ? process.env.GHL_PIT_TOKEN
        : undefined
  if (!token) throw new Error('Giveaway sender is not configured.')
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

async function verifySender(sender: GiveawaySender) {
  const id = locationFor(sender)
  const data = await ghl<{ location?: { id?: string; companyId?: string } }>(sender, '/locations/' + id)
  return (
    data.location?.id === id &&
    data.location.companyId === (sender === 'original' ? ORIGINAL_COMPANY : GROWTHOS_COMPANY)
  )
}
export async function checkGhlConnection() {
  return ghlConfigured() && (await verifySender('growthos'))
}

export async function hasScopedSenderReadiness() {
  const [state] = await giveawayDb()`select count(distinct kind)=2 as ready from giveaway_events
    where campaign_id=${CAMPAIGN_ID} and kind in ('readiness_receipt','readiness_result')
    and detail->>'state'='accepted' and detail->>'locationId'=${GROWTHOS_LOCATION} and detail->>'companyId'=${GROWTHOS_COMPANY}
    and length(detail->>'messageId')>0`
  return state?.ready === true
}

function assertRecipient(
  sender: GiveawaySender,
  contact: GhlContact | undefined,
  email: string,
): asserts contact is GhlContact {
  if (
    !contact?.id ||
    contact.locationId !== locationFor(sender) ||
    contact.email?.trim().toLowerCase() !== email.trim().toLowerCase()
  )
    throw new Error('Giveaway contact does not match its assigned location and recipient.')
}

// A sparse lookup or create response provides only a candidate. Never link an
// entry or send using the candidate until Get Contact confirms its identity.
function candidateId(sender: GiveawaySender, contact: GhlContact | undefined, email: string) {
  if (!contact || typeof contact.id !== 'string' || !contact.id.trim())
    throw new RecipientReadPending('Giveaway contact lookup returned no usable ID.')
  if (
    (contact.locationId !== undefined && contact.locationId !== locationFor(sender)) ||
    (contact.email !== undefined && contact.email?.trim().toLowerCase() !== email.trim().toLowerCase())
  )
    throw new Error('Giveaway contact does not match its assigned location and recipient.')
  return contact.id
}

// Only throw this before the message POST, when repeating verification is safe.
export class RecipientReadPending extends Error {}

async function recipientRead<T>(sender: GiveawaySender, path: string): Promise<T> {
  try {
    return await ghl<T>(sender, path)
  } catch {
    throw new RecipientReadPending('Giveaway contact read is unavailable.')
  }
}

async function lookupRecipient(sender: GiveawaySender, email: string) {
  const query = new URLSearchParams({ locationId: locationFor(sender), email })
  const found = await recipientRead<{ contact?: GhlContact | null; contacts?: GhlContact[] }>(
    sender,
    '/contacts/search/duplicate?' + query,
  )
  if (found?.contact) {
    if (found.contacts !== undefined) throw new Error('Giveaway duplicate lookup returned conflicting results.')
    return candidateId(sender, found.contact, email)
  }
  if (Array.isArray(found?.contacts)) {
    if (found.contacts.length > 1) throw new Error('Giveaway recipient is ambiguous.')
    if (found.contacts.length) return candidateId(sender, found.contacts[0], email)
    return null
  }
  if (found?.contact === null) return null
  throw new RecipientReadPending('Giveaway duplicate lookup returned no result status.')
}

async function verifiedContact(sender: GiveawaySender, id: string, email: string) {
  const result = await recipientRead<{ contact?: GhlContact }>(sender, '/contacts/' + encodeURIComponent(id))
  const contact = result?.contact
  if (!contact?.id || !contact.locationId || !contact.email)
    throw new RecipientReadPending('Giveaway contact read is missing recipient identity.')
  assertRecipient(sender, contact, email)
  if (contact.id !== id) throw new Error('Giveaway contact ID mismatch.')
  return contact
}

async function getContact(entry: Entry, sender: GiveawaySender): Promise<GhlContact> {
  if (sender === 'original' && entry.ghl_contact_id)
    return verifiedContact(sender, entry.ghl_contact_id, entry.email)
  let id = await lookupRecipient(sender, entry.email)
  // A saved ID can be reused only in the entrant’s original scope. Reject a
  // conflicting GrowthOS link rather than replacing an existing identity.
  if (entry.ghl_contact_id && entry.ghl_contact_id !== id)
    throw new Error('Historical giveaway contact needs reconciliation.')
  if (!id) {
    const [firstName, ...rest] = entry.name.split(/\s+/)
    const { contact } = await ghl<{ contact?: GhlContact }>(sender, '/contacts/', {
      method: 'POST',
      body: JSON.stringify({
        locationId: locationFor(sender),
        firstName,
        lastName: rest.join(' '),
        name: entry.name,
        email: entry.email,
        phone: entry.phone || undefined,
        companyName: entry.business,
        source: 'Golden Ticket Giveaway',
      }),
    })
    try {
      id = candidateId(sender, contact, entry.email)
      // A create has reached the provider. If verification fails, require a
      // reviewed retry to prevent a second create while lookup is catching up.
      const created = await verifiedContact(sender, id, entry.email)
      await contactLinked(entry.id, created.id)
      return created
    } catch {
      throw new Error('Giveaway contact creation needs reconciliation before retry.')
    }
  }
  const contact = await verifiedContact(sender, id, entry.email)
  if (!entry.ghl_contact_id) await contactLinked(entry.id, contact.id)
  return contact
}

function optOut(contact: GhlContact, channel: 'Email' | 'SMS') {
  // Get Contact (2021-07-28): an omitted global flag is false, an omitted
  // channel is inactive. Unknown values are not evidence of an opt-out.
  if (contact.dnd === true) return true
  const settings = contact.dndSettings
  const value = settings?.[channel]
  const status = value?.status
  if (status === 'active' || status === 'permanent') return true
  if (
    (contact.dnd !== undefined && contact.dnd !== false) ||
    (settings !== undefined && (!settings || typeof settings !== 'object' || Array.isArray(settings))) ||
    (value !== undefined && status !== 'inactive')
  )
    throw new RecipientReadPending('Giveaway contact communication preferences could not be verified.')
  return false
}

async function deliver(item: ClaimedNotification) {
  const smsDisabled = () => item.channel === 'sms' && process.env.GIVEAWAY_SMS_ENABLED !== 'true'
  if (smsDisabled())
    return dispatchClaimedNotification(item, async () => ({
      outcome: 'suppressed',
      reason: 'Giveaway text notifications are disabled.',
    }))
  const contact = await getContact(item, item.sender)
  return dispatchClaimedNotification(item, async (entry, c) => {
    if (smsDisabled()) return { outcome: 'suppressed', reason: 'Giveaway text notifications are disabled.' }
    const channel = item.channel === 'sms' ? 'SMS' : 'Email'
    assertRecipient(item.sender, contact, entry.email)
    if (
      channel === 'SMS' &&
      (!entry.phone || !contact.phone || entry.phone.replace(/\D/g, '') !== contact.phone.replace(/\D/g, ''))
    )
      return { outcome: 'suppressed' as const, reason: 'CRM recipient phone does not match the entry.' }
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
    const result = await ghl<{ messageId?: string; message?: { id?: string } }>(
      item.sender,
      '/conversations/messages',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    )
    const providerId = result.messageId ?? result.message?.id
    if (!providerId) throw new Error('GoHighLevel did not acknowledge the message.')
    return { outcome: 'accepted' as const, providerId, reason: null }
  })
}
export async function dispatchOutbox(limit = 2) {
  let accepted = 0,
    failed = 0,
    suppressed = 0
  if (process.env.VERCEL_ENV !== 'production') return { accepted, failed, suppressed, paused: true }
  let growthos = false
  if (ghlConfigured()) {
    try {
      const [campaign] =
        await giveawayDb()`select config->>'messagingTested'='true' and phase<>'draft' as ready
        from giveaway_campaigns where id=${CAMPAIGN_ID}`
      growthos = Boolean(
        campaign?.ready && (await hasScopedSenderReadiness()) && (await checkGhlConnection()),
      )
    } catch {
      // New-sender configuration or provider availability cannot hold an original entrant's result.
    }
  }
  let original = false
  if (originalSenderConfigured()) {
    // The former location is touched only for an outstanding notice on a recorded original entry.
    const [pending] =
      await giveawayDb()`select exists(select 1 from giveaway_outbox o join giveaway_entries e on e.id=o.entry_id
      join giveaway_events v on v.campaign_id=e.campaign_id and v.entry_id=e.id and v.kind='entry_received'
      where e.campaign_id=${CAMPAIGN_ID} and ((o.state='pending' and o.available_at<=now())
        or (o.state='processing' and o.claimed_at<clock_timestamp()-interval '2 minutes'))
      and not(v.detail ? 'senderLocationId') and not(v.detail ? 'senderEnvironment')
      and v.detail->>'rulesAccepted'='true' and v.detail->>'rulesVersion'=e.rules_version) as needed`
    if (pending?.needed) {
      try {
        original = await verifySender('original')
      } catch {
        /* Keep existing notices pending. */
      }
    }
  }
  if (!original && !growthos) return { accepted, failed, suppressed, paused: true }
  await recoverStaleNotifications()
  for (let n = 0; n < Math.min(2, Math.max(1, limit)); n++) {
    const item = await claimNotification({ growthos, original })
    if (!item) break
    try {
      const result = await deliver(item)
      if (result?.outcome === 'accepted') accepted++
      else if (result?.outcome === 'suppressed') suppressed++
      else if (result) failed++
    } catch (error) {
      // Only failed pre-message reads are safe to check again automatically.
      // A lost acknowledgement after POST requires operator reconciliation.
      const reason = error instanceof Error ? error.message.slice(0, 300) : 'Notification failed.'
      const outcome = error instanceof RecipientReadPending ? 'deferred' : 'uncertain'
      await notificationOutcome(item.outbox_id, outcome, null, reason, item.attempts)
      failed++
    }
  }
  return { accepted, failed, suppressed }
}
// Owner-only launch diagnostic. Fixed verified contact and destination; never
// accepts a recipient from a request or creates an entry/public winner.
export async function sendOwnerReadinessEmail(kind: 'receipt' | 'result') {
  if (!(await checkGhlConnection())) throw new Error('Unexpected giveaway sender location.')
  const id = await lookupRecipient('growthos', OWNER_EMAIL)
  if (!id) throw new Error('Owner contact is not present in GrowthOS.')
  const contact = await verifiedContact('growthos', id, OWNER_EMAIL)
  if (optOut(contact, 'Email')) throw new Error('Owner receipt recipient is unavailable.')
  const subject = `[TEST ONLY] Golden Ticket ${kind === 'receipt' ? 'entry confirmation' : 'winner result'} — launch verification`
  const text =
    kind === 'receipt'
      ? 'This is a TEST ONLY entry-confirmation email from the deployed Golden Ticket application through GoHighLevel. No contest entry has been created. Real entrant emails will confirm receipt and link to their private receipt and Official Rules.'
      : 'This is a TEST ONLY result-notification email from the deployed Golden Ticket application through GoHighLevel. No winner has been drawn or published. Real result emails will name the verified, accepted winner and link to the campaign result.'
  const result = await ghl<{ messageId?: string; message?: { id?: string }; conversationId?: string }>(
    'growthos',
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
