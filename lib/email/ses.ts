import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'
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
  text?: string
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
            Text: params.text ? {
              Data: params.text,
              Charset: 'UTF-8',
            } : undefined,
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
  } catch (err: any) {
    const errorMsg = err?.message || String(err)
    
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
