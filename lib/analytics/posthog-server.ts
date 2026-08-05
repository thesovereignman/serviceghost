import { PostHog } from 'posthog-node'

/**
 * Server-side PostHog (assessment_delivered, checkout_paid later).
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
