import { htmlToText } from '@/lib/email/plain-text'

export type OutboundKind = 'transactional' | 'marketing'

export const SES_TRANSACTIONAL_CONFIG_SET = 'sg-tx'
export const SES_MARKETING_CONFIG_SET = 'sg-news'
export const TEAM_REPLY_TO = 'team@serviceghost.co'

export function listUnsubscribeHeaders(url: string): Array<{ Name: string; Value: string }> {
  return [
    { Name: 'List-Unsubscribe', Value: `<${url}>` },
    { Name: 'List-Unsubscribe-Post', Value: 'List-Unsubscribe=One-Click' },
  ]
}

/** Transactional mail always uses sg-tx. Marketing uses sg-news only when that set exists. */
export function resolveConfigurationSet(
  kind: OutboundKind,
  marketingSetExists: boolean
): string | undefined {
  if (kind === 'marketing') return marketingSetExists ? SES_MARKETING_CONFIG_SET : undefined
  return SES_TRANSACTIONAL_CONFIG_SET
}

export function buildSesSendInput(params: {
  from: string
  to: string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
  kind?: OutboundKind
  marketingSetExists?: boolean
  listUnsubscribeUrl?: string
}) {
  const kind = params.kind ?? 'transactional'
  const text = (params.text?.trim() || htmlToText(params.html) || params.subject).trim()
  const headers =
    kind === 'marketing' && params.listUnsubscribeUrl
      ? listUnsubscribeHeaders(params.listUnsubscribeUrl)
      : undefined
  const configurationSetName = resolveConfigurationSet(kind, Boolean(params.marketingSetExists))

  return {
    FromEmailAddress: params.from,
    Destination: { ToAddresses: params.to },
    ReplyToAddresses: [params.replyTo?.trim() || TEAM_REPLY_TO],
    ...(configurationSetName ? { ConfigurationSetName: configurationSetName } : {}),
    Content: {
      Simple: {
        Subject: { Data: params.subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: params.html, Charset: 'UTF-8' },
          Text: { Data: text, Charset: 'UTF-8' },
        },
        ...(headers ? { Headers: headers } : {}),
      },
    },
  }
}
