import { SESv2Client } from '@aws-sdk/client-sesv2'
import { env } from '@/lib/env'

let sesClient: SESv2Client | null = null

export function getSesClient(): SESv2Client | null {
  if (!env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) return null
  if (!sesClient) {
    sesClient = new SESv2Client({
      region: env.AWS_REGION || 'us-west-2',
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      },
    })
  }
  return sesClient
}

export function isSESConfigured(): boolean {
  return !!(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY)
}
