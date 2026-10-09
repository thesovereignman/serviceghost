import { PostHog } from 'posthog-node'
import { isInternalHost, shouldCaptureServerEvents } from '@/lib/analytics/internal'
import { leadAliasId, normalizeEmail } from '@/lib/analytics/events'

export { parseHiddenField, parseVisitorDistinctId } from '@/lib/analytics/internal'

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
 * Tie a server event to the browser visitor, then alias that id to email
 * so `$pageview` / `assessment_started` and `assessment_submitted` share one person.
 */
export async function captureIdentifiedServerEvent({
  visitorDistinctId,
  email,
  leadId,
  event,
  properties,
}: {
  visitorDistinctId?: string | null
  email: string
  leadId?: string | null
  event: string
  properties?: Record<string, string | number | boolean | null | undefined>
}) {
  const personEmail = normalizeEmail(email)
  const visitor = visitorDistinctId?.trim() || ''
  const distinctId = visitor || personEmail
  const identityFallback = !visitor || visitor.toLowerCase() === personEmail

  try {
    await captureServerEvent(distinctId, event, {
      ...properties,
      identity_fallback: identityFallback,
    })

    const ph = getClient()
    if (!ph) return
    if (await hostIsInternal()) return

    if (visitor && visitor.toLowerCase() !== personEmail) {
      ph.alias({
        distinctId: personEmail,
        alias: visitor,
      })
    }
    if (leadId) {
      ph.alias({
        distinctId: personEmail,
        alias: leadAliasId(leadId),
      })
    }
    await ph.flush()
  } catch (err) {
    console.error('[posthog] identified capture failed', err)
  }
}
