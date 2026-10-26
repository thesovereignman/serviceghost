import { PostHog } from 'posthog-node'
import { isInternalHost, shouldCaptureServerEvents } from '@/lib/analytics/internal'
import { leadAliasId } from '@/lib/analytics/events'

export { parseHiddenField, parseVisitorDistinctId, parseVisitorSessionId } from '@/lib/analytics/internal'

/**
 * Server-side PostHog (assessment_submitted, later assessment_delivered / checkout_paid).
 * No-ops when NEXT_PUBLIC_POSTHOG_KEY is unset, or on preview / local dev.
 */
let client: PostHog | null = null

function getClient(): PostHog | null {
  if (!shouldCaptureServerEvents()) return null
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

async function hostIsInternal(): Promise<boolean> {
  try {
    const { headers } = await import('next/headers')
    const host = (await headers()).get('host')
    if (!host) return false
    return isInternalHost(host.split(',')[0]!.trim())
  } catch {
    return false
  }
}

export async function captureServerEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, string | number | boolean | null | undefined>
) {
  if (!distinctId) return
  const ph = getClient()
  if (!ph) return
  if (await hostIsInternal()) return
  ph.capture({
    distinctId,
    event,
    properties: { ...properties, source: 'server' },
  })
  await ph.flush()
}

/**
 * Tie a server event to the browser visitor and opaque lead ID. Never send
 * a raw customer email as a PostHog distinct ID or alias.
 */
export async function captureIdentifiedServerEvent({
  visitorDistinctId,
  leadId,
  event,
  properties,
}: {
  visitorDistinctId?: string | null
  leadId: string
  event: string
  properties?: Record<string, string | number | boolean | null | undefined>
}) {
  const visitor = visitorDistinctId?.trim() || ''
  const leadIdentity = leadAliasId(leadId)
  const distinctId = visitor || leadIdentity
  const identityFallback = !visitor

  try {
    await captureServerEvent(distinctId, event, {
      ...properties,
      identity_fallback: identityFallback,
    })

    const ph = getClient()
    if (!ph) return
    if (await hostIsInternal()) return

    if (visitor && visitor !== leadIdentity) {
      ph.alias({
        distinctId: visitor,
        alias: leadIdentity,
      })
    }
    await ph.flush()
  } catch {
    console.error('[posthog] identified capture failed')
  }
}
