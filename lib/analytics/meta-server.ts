import { createHash } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { OPTIONAL_TRACKING_COOKIE } from '@/lib/analytics/consent'
import { isInternalHost } from '@/lib/analytics/internal'
import { SERVICE_GHOST_META_DATASET_ID } from '@/lib/analytics/meta-config'

export type ConfirmedMetaEvent = 'Lead' | 'Contact'

export type MetaRequestContext = {
  consent: boolean
  gpc: boolean
  host: string
  userAgent: string
  fbp?: string
  fbc?: string
}

function cleanCookie(raw: string | undefined): string | undefined {
  return raw && /^[A-Za-z0-9._-]{1,200}$/.test(raw) ? raw : undefined
}

export async function readMetaRequestContext(): Promise<MetaRequestContext> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()])
  return {
    consent: cookieStore.get(OPTIONAL_TRACKING_COOKIE)?.value === 'granted',
    gpc: headerStore.get('sec-gpc') === '1',
    host: (headerStore.get('host') || '').split(',')[0]!.trim(),
    userAgent: (headerStore.get('user-agent') || '').slice(0, 500),
    fbp: cleanCookie(cookieStore.get('_fbp')?.value),
    fbc: cleanCookie(cookieStore.get('_fbc')?.value),
  }
}

export function metaDeliveryEnabled(context: MetaRequestContext): boolean {
  return process.env.VERCEL_ENV === 'production'
    && process.env.SG_META_ENABLED === 'true'
    && context.consent
    && !context.gpc
    && !!context.userAgent
    && (context.host === 'serviceghost.ai' || context.host === 'www.serviceghost.ai')
    && !isInternalHost(context.host)
    && process.env.SG_META_DATASET_ID === SERVICE_GHOST_META_DATASET_ID
    && /^v\d+\.\d+$/.test(process.env.SG_META_GRAPH_API_VERSION || '')
    && !!process.env.SG_META_CAPI_ACCESS_TOKEN
}

export function buildConfirmedMetaEvent(params: {
  eventName: ConfirmedMetaEvent
  sourceId: string
  email: string
  occurredAt: Date
  context: MetaRequestContext
}) {
  const { eventName, sourceId, email, occurredAt, context } = params
  if (!/^[0-9a-f-]{36}$/i.test(sourceId)) throw new Error('Invalid lead ID')
  const path = eventName === 'Lead' ? '/assessment' : '/contact'
  const userData: Record<string, string | string[]> = {
    em: [createHash('sha256').update(email.trim().toLowerCase()).digest('hex')],
    client_user_agent: context.userAgent,
  }
  if (context.fbp) userData.fbp = context.fbp
  if (context.fbc) userData.fbc = context.fbc
  return {
    event_name: eventName,
    event_time: Math.floor(occurredAt.getTime() / 1000),
    event_id: `sg-${eventName.toLowerCase()}-${sourceId}`,
    event_source_url: `https://serviceghost.ai${path}`,
    action_source: 'website' as const,
    user_data: userData,
  }
}

/** One best-effort attempt; source DB rows remain authoritative if Meta delivery fails. */
export async function sendConfirmedMetaEvent(params: {
  eventName: ConfirmedMetaEvent
  sourceId: string
  email: string
  occurredAt: Date
  context: MetaRequestContext
}): Promise<boolean> {
  if (!metaDeliveryEnabled(params.context)) return false
  const event = buildConfirmedMetaEvent(params)
  const url = `https://graph.facebook.com/${process.env.SG_META_GRAPH_API_VERSION}/${process.env.SG_META_DATASET_ID}/events`
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [event], access_token: process.env.SG_META_CAPI_ACCESS_TOKEN }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) {
      console.warn('[meta] event rejected', { eventName: params.eventName, status: response.status })
      return false
    }
    const result = await response.json() as { events_received?: number }
    if (result.events_received !== 1) {
      console.warn('[meta] event not accepted', { eventName: params.eventName })
      return false
    }
    return true
  } catch {
    console.warn('[meta] event delivery failed', { eventName: params.eventName })
    return false
  }
}
