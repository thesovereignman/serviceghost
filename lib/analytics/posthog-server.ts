import { PostHog } from 'posthog-node'
import { EVENT, type EventProps, type PropertyValue } from '@/lib/analytics/events'

/**
 * Server-side PostHog (assessment_submitted, teaser_email_sent).
 * No-ops when NEXT_PUBLIC_POSTHOG_KEY is unset.
 */
let client: PostHog | null = null

function getClient(): PostHog | null {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return null
  if (!client) {
    client = new PostHog(key, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com',
      flushAt: 1,
      flushInterval: 0,
    })
  }
  return client
}

export async function captureServerEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, string | number | boolean | null | undefined>
) {
  const ph = getClient()
  if (!ph) return
  ph.capture({
    distinctId,
    event,
    properties: { ...properties, source: 'server' },
  })
  await ph.flush()
}

export async function identifyServer(
  distinctId: string,
  properties?: Record<string, string | number | boolean | null | undefined>
) {
  const ph = getClient()
  if (!ph) return
  ph.identify({
    distinctId,
    properties,
  })
  await ph.flush()
}

/** Alias `lead_<id>` onto the email distinct id. */
export async function trackServer<E extends keyof EventProps>(
  distinctId: string,
  event: E,
  properties: EventProps[E]
): Promise<void> {
  await captureServerEvent(distinctId, EVENT[event], properties as Record<string, PropertyValue>)
}

export async function aliasServer(distinctId: string, alias: string) {
  const ph = getClient()
  if (!ph || !alias || alias === distinctId) return
  ph.alias({
    distinctId,
    alias,
  })
  await ph.flush()
}
