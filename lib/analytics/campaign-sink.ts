import { createHash } from 'node:crypto'

const US_HOST = 'https://us.i.posthog.com'
const SERVICE_GHOST_TOKEN_HASH = '711933d82962c56afc85438c82ad73350b0af5db5730862138938a0a1ba333d7'

export type CampaignEvent = {
  uuid: string
  event: string
  timestamp: string
  properties: Record<string, unknown>
}

export function serviceGhostCampaignToken() {
  const token = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = (process.env.NEXT_PUBLIC_POSTHOG_HOST || US_HOST).replace(/\/$/, '')
  if (
    process.env.VERCEL_ENV !== 'production' ||
    !token ||
    host !== US_HOST ||
    createHash('sha256').update(token).digest('hex') !== SERVICE_GHOST_TOKEN_HASH
  ) {
    throw Error('POSTHOG_PROJECT_MISMATCH')
  }
  return token
}

export async function sendCampaignEvent(event: CampaignEvent) {
  const token = serviceGhostCampaignToken()
  const distinctId = event.properties.distinct_id
  if (!event.event || typeof distinctId !== 'string' || !distinctId) throw Error('Incomplete campaign event')
  const res = await fetch(US_HOST + '/batch/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      api_key: token,
      historical_migration: true,
      batch: [
        {
          ...event,
          distinct_id: distinctId,
          properties: {
            ...event.properties,
            $ip: null,
            $geoip_disable: true,
            $process_person_profile: false,
          },
        },
      ],
    }),
  })
  if (!res.ok) throw Error('PostHog campaign batch returned HTTP ' + res.status)
}
