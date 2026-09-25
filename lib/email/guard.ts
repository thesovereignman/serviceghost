import 'server-only'
import { emailDomain, isBlockedRoleAddress, isDisposableDomain, normalizeEmailAddress, SHARED_MAILBOX_DOMAINS } from './address'
import { getCampaign, type Campaign, type CampaignId, type CampaignMessageKind, type ConsentKind } from './campaigns'
import { escapeHtml, senderPostalAddress, sesReplyTo } from './footer'
import { recipientDomainHash, recipientHash } from './hash'
import { domainHasMx } from './mx'
import { sendEmail, sesSendingDisabled, type TransportMessage, type TransportRefusal, type TransportResult } from './ses'
import { staffAllowlist } from './staff'
import { emailGuardStore } from './store'

/**
 * The Service Ghost send guard: the policy layer every send uses
 * (docs/email/SES-RULES.md §5 steps 1-7 and 10). It fails closed: any failed
 * check returns { ok: false, reason } without calling SES, it never throws,
 * and there is no fallback provider (K3; staff alerts alone have K3-a in
 * lib/email/staff-alert.ts).
 *
 *  1. kill switch      SES_SENDING_DISABLED === 'true'
 *  2. campaign         in lib/email/campaigns.ts, active, guarded; the stream,
 *                      subject and commercial class come from there
 *  3. recipient        one address, not a role address, not disposable, MX
 *  7. content          template subject, no shortened links, Privacy/Terms,
 *                      postal address and opt-out on commercial mail
 *  4. consent          by stream: staff allowlist, a request the recipient
 *                      made, or confirmed double opt-in; commercial mail also
 *                      needs the recipient's country recorded as the US (C10)
 *  5. suppression      the app tables (bounces, complaints, stop-all
 *                      unsubscribes; marketing-only opt-outs on news)
 *  6. caps             brand 50/day, campaign budget, per recipient (a day
 *                      or a cooldown), per recipient domain and per object,
 *                      reserved atomically
 * 8-9. send            lib/email/ses.ts (tenant, config set, From, tags)
 * 10. record           email_sends: message id, recipient hash, campaign
 *
 * Path A (sg-path-a-ready) is not guarded: founder decision 2026-09-25, see
 * sendScorecardReadyEmail in lib/leads/notify.ts. Never route anything else
 * around this function.
 */

export interface GuardedMessage {
  campaignId: CampaignId
  /** A message kind of the campaign; it fixes the subject and the commercial class. */
  kind: string
  to: string
  subject: string
  text: string
  html?: string
  /** The id of the lead, outbox row or user this send is about (the campaign's object tag). */
  objectId: string
  /** Extra correlation tags, for example case_id. */
  tags?: Record<string, string>
  /** Only campaigns with replyTo 'caller' use this (staff alerts: the lead's address). */
  replyTo?: string
  /** A visible link that stops all Service Ghost email; required on commercial and news mail (U4). */
  optOutUrl?: string
  /** The RFC 8058 one-click URL; required on news (U1). */
  listUnsubscribeUrl?: string
}

export type GuardRefusal =
  | TransportRefusal
  | 'not_guarded_campaign' | 'news_requires_double_opt_in' | 'unknown_message_kind' | 'invalid_object_id'
  | 'recipient_role_address' | 'recipient_disposable_domain' | 'recipient_no_mx' | 'recipient_mx_unverified'
  | 'subject_not_template' | 'shortened_link' | 'missing_privacy_terms' | 'postal_address_missing' | 'postal_address_not_in_body' | 'missing_opt_out'
  | 'missing_reply_to' | 'no_consent' | 'recipient_country_not_us' | 'suppressed' | 'email_hash_unavailable'
  | ReservationRefusal | 'guard_store_unavailable'

export type GuardResult =
  | { ok: true; messageId: string; sendId: string }
  | { ok: false; reason: GuardRefusal; uncertain: boolean; retryable: boolean }

// ---------------------------------------------------------------------------
// Store: consent, suppression and the send log (lib/email/store.ts on the
// database; unit tests pass a fake).
// ---------------------------------------------------------------------------

export interface ConsentQuery {
  consent: Exclude<ConsentKind, 'staff_allowlist' | 'founder_path_a'>
  recipient: string
  objectId: string
  doubleOptIn: boolean
}

export type ReservationRefusal =
  | 'brand_daily_cap' | 'campaign_daily_budget' | 'recipient_daily_limit' | 'recipient_cooldown' | 'recipient_domain_daily_cap' | 'object_cooldown'

export interface ReservationRequest {
  campaign: Campaign
  kind: string
  objectId: string
  recipientHash: string
  domainHash: string
  /** false for staff mail, Path A and large shared mailbox domains. */
  domainCapped: boolean
}

export type SendCompletion =
  | { status: 'accepted'; messageId: string }
  | { status: 'failed' | 'uncertain'; error: string }

export interface GuardStore {
  hasConsent(query: ConsentQuery): Promise<boolean>
  /**
   * C10: the country recorded with the recipient's own request ('US', 'CA',
   * 'other'), or null when none was recorded. Asked for commercial mail only.
   */
  recipientCountry(query: ConsentQuery): Promise<string | null>
  /** marketing: the campaign is news (marketing-only opt-outs apply, R1). */
  isSuppressed(recipientHash: string, options: { ignoreUnsubscribe: boolean; marketing: boolean }): Promise<boolean>
  /** Atomically checks every cap and inserts a 'reserved' email_sends row. */
  reserve(request: ReservationRequest): Promise<{ ok: true; sendId: string } | { ok: false; reason: ReservationRefusal }>
  complete(sendId: string, completion: SendCompletion): Promise<void>
}

export interface GuardDeps {
  store?: GuardStore
  /** Defaults to the SES transport; tests pass a fake client through it. */
  transport?: (message: TransportMessage) => Promise<TransportResult>
  resolveMx?: (domain: string) => Promise<boolean>
  env?: NodeJS.ProcessEnv
}

/** Ids tagged on the message and matched in the database. */
const OBJECT_ID = /^[A-Za-z0-9_-]{1,128}$/
/** Cap refusals that clear on their own (next UTC day or rolling window). */
const RETRYABLE_RESERVATION: readonly ReservationRefusal[] = ['brand_daily_cap', 'campaign_daily_budget', 'recipient_cooldown', 'recipient_domain_daily_cap']

function refuse(reason: GuardRefusal, { uncertain = false, retryable = false } = {}): GuardResult {
  return { ok: false, reason, uncertain, retryable }
}

/** Public URL shorteners (C6). Links must point at their real destination. */
export const SHORTENER_DOMAINS = new Set([
  'bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly',
  'shorturl.at', 'tiny.cc', 'rb.gy', 't.ly', 'bl.ink', 'lnkd.in', 'shorte.st', 'soo.gd', 's.id', 'v.gd',
])

function linkHosts(body: string): string[] {
  return [...body.matchAll(/\bhttps?:\/\/([^/\s"'<>?#:]+)/gi)].map((match) => match[1].toLowerCase())
}

function hasShortenedLink(body: string): boolean {
  return linkHosts(body).some((host) => SHORTENER_DOMAINS.has(host) || [...SHORTENER_DOMAINS].some((domain) => host.endsWith(`.${domain}`)))
}

const PRIVACY_LINK = /\bhttps?:\/\/[^\s"'<>]+\/privacy(?=["'<>\s?#]|$)/
const TERMS_LINK = /\bhttps?:\/\/[^\s"'<>]+\/terms(?=["'<>\s?#]|$)/

function includesIn(message: Pick<GuardedMessage, 'text' | 'html'>, value: string): boolean {
  return message.text.includes(value) && (!message.html || message.html.includes(escapeHtml(value)))
}

/** §5 step 7. Pure: returns the first content refusal, or null. */
export function contentRefusal(campaign: Campaign, kind: CampaignMessageKind, message: GuardedMessage, env: NodeJS.ProcessEnv = process.env): GuardRefusal | null {
  // C3/P6: the subject is the template's; staff alerts alone build their own.
  if (kind.subject === null ? campaign.stream !== 'internal' : message.subject !== kind.subject) return 'subject_not_template'
  const bodies = [message.text, ...(message.html ? [message.html] : [])]
  if (bodies.some(hasShortenedLink)) return 'shortened_link'
  if (!bodies.every((body) => PRIVACY_LINK.test(body) && TERMS_LINK.test(body))) return 'missing_privacy_terms'
  if (kind.commercial) {
    // C1: never invented. Unset SG_SENDER_POSTAL_ADDRESS refuses every
    // commercial message (teaser, reminders, the confirmation with its CTA).
    const address = senderPostalAddress(env)
    if (!address) return 'postal_address_missing'
    if (!includesIn(message, address)) return 'postal_address_not_in_body'
  }
  if (kind.commercial || campaign.stream === 'news') {
    let url: URL | null = null
    try { url = new URL(message.optOutUrl ?? '') } catch { url = null }
    if (!url || url.protocol !== 'https:' || !includesIn(message, message.optOutUrl!)) return 'missing_opt_out'
  }
  return null
}

export { domainHasMx }

function replyToFor(campaign: Campaign, message: GuardedMessage, env: NodeJS.ProcessEnv): { ok: true; replyTo?: string } | { ok: false; reason: GuardRefusal } {
  if (campaign.replyTo === 'caller') return { ok: true, replyTo: message.replyTo }
  const configured = sesReplyTo(env)
  if (configured === 'invalid') return { ok: false, reason: 'invalid_reply_to' }
  if (!configured) return campaign.replyTo === 'required' ? { ok: false, reason: 'missing_reply_to' } : { ok: true }
  return { ok: true, replyTo: configured }
}

/** Send one guarded message. Never throws. */
export async function sendGuardedEmail(message: GuardedMessage, deps: GuardDeps = {}): Promise<GuardResult> {
  const env = deps.env ?? process.env
  // 1. Kill switch (V6).
  if (sesSendingDisabled(env)) return refuse('ses_sending_disabled', { retryable: true })

  // 2. Campaign (F5, S2).
  const campaign = getCampaign(message.campaignId)
  if (!campaign) return refuse('unknown_campaign')
  if (!campaign.guarded) return refuse('not_guarded_campaign')
  if (campaign.status !== 'active') return refuse('campaign_not_active')
  if (campaign.stream === 'news' && !campaign.doubleOptIn) return refuse('news_requires_double_opt_in')
  const kind = campaign.kinds[message.kind]
  if (!kind) return refuse('unknown_message_kind')
  if (!OBJECT_ID.test(message.objectId)) return refuse('invalid_object_id')

  // 3. Recipient (F6, P7).
  const to = normalizeEmailAddress(message.to)
  if (!to) return refuse('invalid_recipient')
  if (isBlockedRoleAddress(to)) return refuse('recipient_role_address')
  const domain = emailDomain(to)
  if (isDisposableDomain(domain)) return refuse('recipient_disposable_domain')

  // 7. Content, before any I/O (C1, C3, C5, C6, U4).
  const content = contentRefusal(campaign, kind, message, env)
  if (content) return refuse(content)
  const replyTo = replyToFor(campaign, message, env)
  if (!replyTo.ok) return refuse(replyTo.reason)

  // The keyed recipient hashes (lib/email/hash.ts); production without
  // SG_EMAIL_HASH_SECRET cannot check suppressions or record the send.
  let hash: string
  let domainHash: string
  try {
    hash = recipientHash(to, env)
    domainHash = recipientDomainHash(to, env)
  } catch {
    return refuse('email_hash_unavailable')
  }

  const external = campaign.stream !== 'internal'
  let sendId: string
  const store = deps.store ?? emailGuardStore()
  try {
    // 3 (cont.). The recipient domain accepts mail.
    if (external) {
      let mx: boolean
      try { mx = await (deps.resolveMx ?? domainHasMx)(domain) } catch { return refuse('recipient_mx_unverified', { retryable: true }) }
      if (!mx) return refuse('recipient_no_mx')
    }

    // 4. Consent (P1, P2, P5, S6).
    const consented = campaign.consent === 'staff_allowlist'
      ? staffAllowlist(env).includes(to)
      : campaign.consent !== 'founder_path_a' &&
        await store.hasConsent({ consent: campaign.consent, recipient: to, objectId: message.objectId, doubleOptIn: campaign.doubleOptIn })
    if (!consented) return refuse('no_consent')
    // C10: commercial mail only to a recipient recorded as being in the US.
    // Unknown means no commercial mail; Canada, the UK and the EU need
    // elements (CASL, PECR, GDPR Art. 21) the templates do not carry.
    if (kind.commercial && campaign.consent !== 'staff_allowlist' && campaign.consent !== 'founder_path_a') {
      const country = await store.recipientCountry({ consent: campaign.consent, recipient: to, objectId: message.objectId, doubleOptIn: campaign.doubleOptIn })
      if (country !== 'US') return refuse('recipient_country_not_us')
    }

    // 5. Suppression (U6-U8).
    if (await store.isSuppressed(hash, { ignoreUnsubscribe: campaign.ignoresUnsubscribe, marketing: campaign.stream === 'news' })) return refuse('suppressed')

    // 6. Caps (V1, P6), reserved atomically with the send log row (F7).
    const reservation = await store.reserve({
      campaign, kind: message.kind, objectId: message.objectId, recipientHash: hash, domainHash,
      domainCapped: external && !SHARED_MAILBOX_DOMAINS.has(domain),
    })
    if (!reservation.ok) return refuse(reservation.reason, { retryable: RETRYABLE_RESERVATION.includes(reservation.reason) })
    sendId = reservation.sendId
  } catch {
    // Database unavailable (or 0005 not applied): nothing is sent.
    return refuse('guard_store_unavailable', { retryable: true })
  }

  // 8-9. Build and send through the transport (F1-F6).
  const transport = deps.transport ?? ((transportMessage: TransportMessage) => sendEmail(transportMessage, { env }))
  let result: TransportResult
  try {
    result = await transport({
      stream: campaign.stream, campaignId: campaign.id, to, subject: message.subject, text: message.text, html: message.html,
      replyTo: replyTo.replyTo, listUnsubscribeUrl: message.listUnsubscribeUrl,
      tags: { ...message.tags, [campaign.objectTag]: message.objectId, message_kind: message.kind, send_id: sendId },
    })
  } catch {
    result = { ok: false, reason: 'ses_outcome_unknown', uncertain: true, retryable: false }
  }

  // 10. Record the outcome against the reserved row. Ids only, never the address.
  try {
    await store.complete(sendId, result.ok
      ? { status: 'accepted', messageId: result.messageId }
      : { status: result.uncertain ? 'uncertain' : 'failed', error: result.reason })
  } catch {
    console.error('[email] send log not completed', { sendId, campaignId: campaign.id })
  }
  return result.ok ? { ok: true, messageId: result.messageId, sendId } : result
}
