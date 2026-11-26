import {
  ListConfigurationSetsCommand,
  SESv2Client,
  SendEmailCommand,
} from '@aws-sdk/client-sesv2'
import { env } from '@/lib/env'
import { buildSesSendInput, type OutboundKind } from '@/lib/email/outbound'
import { getSesClient, isSESConfigured } from '@/lib/email/ses-client'
import { isEmailSuppressed, isSuppressedSendError, rememberSuppression } from '@/lib/email/suppression'

export { getSesClient, isSESConfigured }

let marketingSetLookup: Promise<boolean> | null = null

/** True when the sg-news configuration set is present in this SES account. */
export async function marketingConfigurationSetAvailable(): Promise<boolean> {
  const client = getSesClient()
  if (!client) return false
  if (!marketingSetLookup) {
    marketingSetLookup = listHasConfigurationSet(client, 'sg-news').catch(() => {
      marketingSetLookup = null
      console.error('[ses] could not list configuration sets')
      return false
    })
  }
  return marketingSetLookup
}

async function listHasConfigurationSet(client: SESv2Client, name: string): Promise<boolean> {
  let token: string | undefined
  do {
    const page = await client.send(new ListConfigurationSetsCommand({ NextToken: token, PageSize: 100 }))
    if (page.ConfigurationSets?.includes(name)) return true
    token = page.NextToken
  } while (token)
  return false
}

export interface SendEmailParams {
  to: string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
  kind?: OutboundKind
  listUnsubscribeUrl?: string
}

/**
 * Send an email via AWS SES. Never throws.
 * Skips addresses on the local or account suppression list instead of retrying them.
 */
export async function sendEmailViaSES(
  params: SendEmailParams
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const client = getSesClient()
  if (!client) {
    return { success: false, error: 'AWS SES credentials not configured' }
  }

  for (const recipient of params.to) {
    if (await isEmailSuppressed(recipient)) {
      console.error('[ses] skipped suppressed recipient')
      return { success: false, error: 'suppressed' }
    }
  }

  const kind = params.kind ?? 'transactional'
  const marketingSetExists = kind === 'marketing' ? await marketingConfigurationSetAvailable() : false
  const input = buildSesSendInput({
    from: env.SES_FROM_EMAIL || 'Service Ghost <scorecards@news.serviceghostmail.com>',
    to: params.to,
    subject: params.subject,
    html: params.html,
    text: params.text,
    replyTo: params.replyTo || env.SES_REPLY_TO_EMAIL,
    kind,
    marketingSetExists,
    listUnsubscribeUrl: params.listUnsubscribeUrl,
  })

  try {
    const response = await client.send(new SendEmailCommand(input))
    return { success: true, messageId: response.MessageId }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    if (isSuppressedSendError(err)) {
      for (const recipient of params.to) {
        await rememberSuppression(recipient, 'ses_suppression', 'send rejected')
      }
      console.error('[ses] recipient is on the SES suppression list')
      return { success: false, error: 'suppressed' }
    }
    if (
      errorMsg.includes('not verified') ||
      errorMsg.includes('MessageRejected') ||
      errorMsg.includes('Email address is not verified')
    ) {
      console.error('[ses] SES sandbox rejection for an unverified recipient')
      return { success: false, error: 'SES Sandbox: recipient email not verified' }
    }
    console.error('[ses] send failed')
    return { success: false, error: errorMsg }
  }
}
