import { SESv2Client, SendEmailCommand, type SendEmailCommandInput } from '@aws-sdk/client-sesv2'
import { env } from '@/lib/env'

let sesClient: SESv2Client | null = null

/**
 * Get or create the SES client. Returns null if AWS credentials are not configured.
 */
function getSESClient(): SESv2Client | null {
  if (!env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) {
    return null
  }

  if (!sesClient) {
    sesClient = new SESv2Client({
      region: env.AWS_REGION,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      },
    })
  }

  return sesClient
}

export interface SendEmailParams {
  to: string[]
  subject: string
  html: string
  replyTo?: string
}

/**
 * Send an email via AWS SES. Never throws — returns success/error status.
 * Logs sandbox-rejection errors clearly. Use this when AWS credentials are configured.
 */
export async function sendEmailViaSES(
  params: SendEmailParams
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const client = getSESClient()

  if (!client) {
    return {
      success: false,
      error: 'AWS SES credentials not configured',
    }
  }

  try {
    const command = new SendEmailCommand({
      FromEmailAddress: env.SES_FROM_EMAIL,
      Destination: {
        ToAddresses: params.to,
      },
      Content: {
        Simple: {
          Subject: {
            Data: params.subject,
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: params.html,
              Charset: 'UTF-8',
            },
          },
        },
      },
      ReplyToAddresses: params.replyTo ? [params.replyTo] : undefined,
    })

    const response = await client.send(command)

    return {
      success: true,
      messageId: response.MessageId,
    }
  } catch (err) {
    const errorMsg = (err instanceof Error && err.message) || String(err)
    
    // Detect sandbox rejections clearly
    if (
      errorMsg.includes('not verified') ||
      errorMsg.includes('MessageRejected') ||
      errorMsg.includes('Email address is not verified')
    ) {
      console.error(
        `[ses] SES SANDBOX REJECTION — recipient not verified. ` +
        `In SES Sandbox, only verified email addresses can receive mail. ` +
        `To: ${params.to.join(', ')}. ` +
        `Error: ${errorMsg}`
      )
      return {
        success: false,
        error: `SES Sandbox: recipient email not verified (${params.to.join(', ')})`,
      }
    }

    console.error('[ses] send failed', err)
    return {
      success: false,
      error: errorMsg,
    }
  }
}

/**
 * Check if SES is configured and should be preferred over Resend.
 */
export function isSESConfigured(): boolean {
  return !!(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY)
}

// ---------------------------------------------------------------------------
// Stream-aware transport (transactional vs promotional)
//
// New senders (platform sign-in links, the assessment outbox) use these
// helpers so every message carries the Service Ghost SES tenant and the
// configuration set of its stream. The legacy sendEmailViaSES above is
// unchanged here; moving it onto a stream is a separate hardening pass.
// ---------------------------------------------------------------------------

export type SesStream = 'tx' | 'news'

export const SES_TENANT_NAME = 'service-ghost'

export const SES_STREAMS = {
  tx: { from: 'Service Ghost <noreply@tx.serviceghostmail.com>', configurationSet: 'sg-tx' },
  news: { from: 'Service Ghost <noreply@news.serviceghostmail.com>', configurationSet: 'sg-news' },
} as const satisfies Record<SesStream, { from: string; configurationSet: string }>

/** Sender identity, tenant and configuration set for a stream. */
export function sesStreamIdentity(stream: SesStream) {
  return {
    FromEmailAddress: SES_STREAMS[stream].from,
    ConfigurationSetName: SES_STREAMS[stream].configurationSet,
    TenantName: SES_TENANT_NAME,
  } satisfies Partial<SendEmailCommandInput>
}

const streamClients = new Map<number, SESv2Client>()

/**
 * Shared SES client for stream senders. Static keys are used when both are
 * configured; otherwise the SDK default credential chain applies (for example
 * a workload identity), and a missing credential fails the send closed.
 * `maxAttempts: 1` is for senders that must never resend automatically,
 * because SES has no idempotency key.
 */
export function getStreamSesClient({ maxAttempts = 3 }: { maxAttempts?: number } = {}): SESv2Client {
  let client = streamClients.get(maxAttempts)
  if (!client) {
    client = new SESv2Client({
      region: env.AWS_REGION,
      maxAttempts,
      ...(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
        ? { credentials: { accessKeyId: env.AWS_ACCESS_KEY_ID, secretAccessKey: env.AWS_SECRET_ACCESS_KEY } }
        : {}),
    })
    streamClients.set(maxAttempts, client)
  }
  return client
}

/**
 * Send one transactional message (text, optional HTML) on the tx stream.
 * Throws on failure so the caller decides what the user sees; never logs the
 * recipient, body or any link it contains.
 */
export async function sendTransactionalEmail(params: {
  to: string
  subject: string
  text: string
  html?: string
  tags?: Record<string, string>
  timeoutMs?: number
}): Promise<{ messageId: string | undefined }> {
  const result = await getStreamSesClient().send(
    new SendEmailCommand({
      ...sesStreamIdentity('tx'),
      Destination: { ToAddresses: [params.to] },
      EmailTags: Object.entries({ brand: 'service-ghost', stream: 'tx', ...(params.tags ?? {}) })
        .map(([Name, Value]) => ({ Name, Value })),
      Content: {
        Simple: {
          Subject: { Data: params.subject, Charset: 'UTF-8' },
          Body: {
            Text: { Data: params.text, Charset: 'UTF-8' },
            ...(params.html ? { Html: { Data: params.html, Charset: 'UTF-8' } } : {}),
          },
        },
      },
    }),
    { abortSignal: AbortSignal.timeout(params.timeoutMs ?? 10_000) },
  )
  return { messageId: result.MessageId }
}
