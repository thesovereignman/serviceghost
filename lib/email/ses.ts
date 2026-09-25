import 'server-only'
import { SESv2Client, SendEmailCommand, type SendEmailCommandInput } from '@aws-sdk/client-sesv2'
import { appAwsCredentials } from '@/lib/aws/credentials'
import { normalizeEmailAddress } from './address'
import { getCampaign, type SesStream } from './campaigns'

/**
 * The Service Ghost SES transport: the ONLY module in the app that may build
 * or send a SendEmailCommand (docs/email/SES-RULES.md F8, §5 steps 8-9).
 * lib/email/source-scan.test.ts fails the build on any other SES send.
 *
 * It enforces the required SendEmail shape (F1-F6) and nothing about who may
 * receive mail: that policy lives in lib/email/guard.ts, which every send
 * uses, except Path A (founder decision 2026-09-25, lib/leads/notify.ts).
 *
 * - Stream is required: 'tx' | 'news' | 'internal' (internal = staff alerts,
 *   sent on the tx identity and sg-tx).
 * - TenantName 'service-ghost' and the stream's configuration set on every send.
 * - From: `Service Ghost <local@tx|news.serviceghostmail.com>`. The local part
 *   comes from SES_FROM_LOCAL_PART (default 'hello'); noreply forms are refused.
 * - Exactly one recipient, EmailTags campaign_id/brand/stream plus the object
 *   id, a Text part, us-west-2, one SDK attempt, no retry on any error.
 * - Kill switch: SES_SENDING_DISABLED === 'true' refuses every send (V6).
 * - Never throws and never logs the recipient, subject, body or links.
 */

export type { SesStream } from './campaigns'
export const SES_TENANT_NAME = 'service-ghost'
export const SES_BRAND = 'service-ghost'
/** The tenant, both sending domains and both configuration sets live here only. */
export const SES_REGION = 'us-west-2'
export const SES_SENDING_DOMAINS = { tx: 'tx.serviceghostmail.com', news: 'news.serviceghostmail.com' } as const
export const SES_CONFIGURATION_SETS = { tx: 'sg-tx', news: 'sg-news' } as const
export const DEFAULT_FROM_LOCAL_PART = 'hello'
const SEND_TIMEOUT_MS = 15_000

/** Tag names the transport owns; callers cannot override them. */
const RESERVED_TAGS = ['campaign_id', 'brand', 'stream'] as const
/** A send must carry at least one of these object ids (F5). */
export const OBJECT_ID_TAGS = ['lead_id', 'case_id', 'outbox_id', 'user_id', 'prospect_id', 'send_id'] as const
/** SES MessageTag: ASCII letters, digits, underscore and dash, at most 256 characters. */
const TAG_TEXT = /^[A-Za-z0-9_-]{1,256}$/
const NOREPLY = /^(?:no|do[-_.]?not)[-_.]?reply$/

export interface TransportMessage {
  stream: SesStream
  campaignId: string
  /** Exactly one address (F6). */
  to: string
  subject: string
  text: string
  html?: string
  /** A mailbox proven to receive mail (F4); staff alerts may use the lead's address. */
  replyTo?: string
  /** Correlation tags: at least one object id (lead_id, case_id, outbox_id, ...). */
  tags: Record<string, string>
  /** Required on news (U1): the one-click unsubscribe URL with an opaque token. */
  listUnsubscribeUrl?: string
}

export type TransportRefusal =
  | 'ses_sending_disabled' | 'unknown_campaign' | 'campaign_not_active' | 'stream_mismatch' | 'invalid_stream'
  | 'invalid_recipient' | 'invalid_reply_to' | 'invalid_subject' | 'missing_text' | 'invalid_tags'
  | 'missing_object_id' | 'missing_list_unsubscribe' | 'invalid_from_local_part'
  | 'aws_credentials_unavailable' | 'ses_throttled' | 'ses_rejected' | 'ses_outcome_unknown'

export type TransportResult =
  | { ok: true; messageId: string }
  /** uncertain: SES may have accepted it; never resend before events reconcile. */
  | { ok: false; reason: TransportRefusal; uncertain: boolean; retryable: boolean }

/** The part of SESv2Client the transport uses; tests pass a fake. */
export interface SesSender {
  send(command: SendEmailCommand, options?: { abortSignal?: AbortSignal }): Promise<{ MessageId?: string }>
}

export interface TransportDeps {
  client?: SesSender
  env?: NodeJS.ProcessEnv
}

function refuse(reason: TransportRefusal, { uncertain = false, retryable = false } = {}): TransportResult {
  return { ok: false, reason, uncertain, retryable }
}

export function sesSendingDisabled(env: NodeJS.ProcessEnv = process.env) {
  return env.SES_SENDING_DISABLED === 'true'
}

/** `Service Ghost <local@tx|news.serviceghostmail.com>`, or null for a refused local part. */
export function sesFromAddress(stream: SesStream, env: NodeJS.ProcessEnv = process.env): string | null {
  const local = (env.SES_FROM_LOCAL_PART || DEFAULT_FROM_LOCAL_PART).trim().toLowerCase()
  if (!/^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?$/.test(local) || NOREPLY.test(local)) return null
  return `Service Ghost <${local}@${stream === 'news' ? SES_SENDING_DOMAINS.news : SES_SENDING_DOMAINS.tx}>`
}

/** U1: RFC 8058 one-click headers for an HTTPS URL carrying an opaque token; null otherwise. */
export function listUnsubscribeHeaders(value: string | undefined): { Name: string; Value: string }[] | null {
  let url: URL
  try { url = new URL(value ?? '') } catch { return null }
  if (url.protocol !== 'https:' || !url.search || url.username || url.password) return null
  return [
    { Name: 'List-Unsubscribe', Value: `<${url.toString()}>` },
    { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' },
  ]
}

/**
 * Validate and build the SendEmail input. Returns a refusal instead of
 * throwing so callers can record why nothing was sent.
 */
export function buildSendEmailInput(message: TransportMessage, env: NodeJS.ProcessEnv = process.env):
  { ok: true; input: SendEmailCommandInput } | { ok: false; reason: TransportRefusal } {
  if (!['tx', 'news', 'internal'].includes(message.stream)) return { ok: false, reason: 'invalid_stream' }
  const campaign = getCampaign(message.campaignId)
  if (!campaign) return { ok: false, reason: 'unknown_campaign' }
  if (campaign.status !== 'active') return { ok: false, reason: 'campaign_not_active' }
  if (campaign.stream !== message.stream) return { ok: false, reason: 'stream_mismatch' }
  const to = normalizeEmailAddress(message.to)
  if (!to) return { ok: false, reason: 'invalid_recipient' }
  let replyTo: string | undefined
  if (message.replyTo !== undefined) {
    const normalized = normalizeEmailAddress(message.replyTo)
    if (!normalized) return { ok: false, reason: 'invalid_reply_to' }
    replyTo = normalized
  }
  if (!message.subject.trim() || message.subject.length > 200 || /[\r\n]/.test(message.subject)) return { ok: false, reason: 'invalid_subject' }
  if (!message.text.trim()) return { ok: false, reason: 'missing_text' }
  const tags = Object.entries(message.tags)
  if (tags.some(([name, value]) => (RESERVED_TAGS as readonly string[]).includes(name) || !TAG_TEXT.test(name) || !TAG_TEXT.test(value))) {
    return { ok: false, reason: 'invalid_tags' }
  }
  if (!tags.some(([name]) => (OBJECT_ID_TAGS as readonly string[]).includes(name))) return { ok: false, reason: 'missing_object_id' }
  let headers: { Name: string; Value: string }[] | undefined
  if (message.stream === 'news') {
    const unsubscribe = listUnsubscribeHeaders(message.listUnsubscribeUrl)
    if (!unsubscribe) return { ok: false, reason: 'missing_list_unsubscribe' }
    headers = unsubscribe
  }
  const from = sesFromAddress(message.stream, env)
  if (!from) return { ok: false, reason: 'invalid_from_local_part' }
  const configurationSet = message.stream === 'news' ? SES_CONFIGURATION_SETS.news : SES_CONFIGURATION_SETS.tx
  return {
    ok: true,
    input: {
      TenantName: SES_TENANT_NAME,
      ConfigurationSetName: configurationSet,
      FromEmailAddress: from,
      ...(replyTo ? { ReplyToAddresses: [replyTo] } : {}),
      Destination: { ToAddresses: [to] },
      EmailTags: [
        { Name: 'campaign_id', Value: campaign.id },
        { Name: 'brand', Value: SES_BRAND },
        { Name: 'stream', Value: message.stream },
        ...tags.map(([Name, Value]) => ({ Name, Value })),
      ],
      Content: {
        Simple: {
          Subject: { Data: message.subject, Charset: 'UTF-8' },
          Body: {
            Text: { Data: message.text, Charset: 'UTF-8' },
            ...(message.html ? { Html: { Data: message.html, Charset: 'UTF-8' } } : {}),
          },
          ...(headers ? { Headers: headers } : {}),
        },
      },
    },
  }
}

/**
 * The fixed client settings: us-west-2, where the tenant, both sending
 * domains and both configuration sets live, and exactly one SDK attempt. SES
 * has no idempotency key, so an automatic retry after a lost response could
 * deliver the message twice. lib/email/ses.test.ts pins both on a real client.
 */
export const SES_CLIENT_CONFIG = { region: SES_REGION, maxAttempts: 1 } as const

/** A real SESv2 client with this app's credentials (lib/aws/credentials.ts). */
export function createSesClient(env: NodeJS.ProcessEnv = process.env): SESv2Client {
  const credentials = appAwsCredentials(env)
  return new SESv2Client({ ...SES_CLIENT_CONFIG, ...(credentials ? { credentials } : {}) })
}

let cachedClient: { key: string; client: SESv2Client } | undefined

function sesClient(env: NodeJS.ProcessEnv): SESv2Client {
  const key = `${env.AWS_ROLE_ARN || ''}|${env.AWS_ACCESS_KEY_ID || ''}`
  if (cachedClient?.key !== key) cachedClient = { key, client: createSesClient(env) }
  return cachedClient.client
}

/** Only an explicit throttle may retry; a lost response stays uncertain (never resent). */
export function classifySesError(error: unknown): TransportResult {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } } | null
  if (e?.name === 'CredentialsProviderError') return refuse('aws_credentials_unavailable', { retryable: true })
  const status = e?.$metadata?.httpStatusCode
  if (e?.name === 'TooManyRequestsException' && status === 429) return refuse('ses_throttled', { retryable: true })
  if (status && status >= 400 && status < 500) return refuse('ses_rejected')
  return refuse('ses_outcome_unknown', { uncertain: true })
}

/** Send one message. Never throws; see the module comment for the contract. */
export async function sendEmail(message: TransportMessage, deps: TransportDeps = {}): Promise<TransportResult> {
  const env = deps.env ?? process.env
  if (sesSendingDisabled(env)) return refuse('ses_sending_disabled', { retryable: true })
  const built = buildSendEmailInput(message, env)
  if (!built.ok) return refuse(built.reason)
  let client: SesSender
  if (deps.client) {
    client = deps.client
  } else {
    const real = sesClient(env)
    // Resolve credentials before the request: a missing credential is a clear
    // "not sent", never an uncertain outcome (fail closed, K2).
    try { await real.config.credentials() } catch { return refuse('aws_credentials_unavailable', { retryable: true }) }
    client = real
  }
  try {
    const result = await client.send(new SendEmailCommand(built.input), { abortSignal: AbortSignal.timeout(SEND_TIMEOUT_MS) })
    return result.MessageId ? { ok: true, messageId: result.MessageId } : refuse('ses_outcome_unknown', { uncertain: true })
  } catch (error) {
    return classifySesError(error)
  }
}
