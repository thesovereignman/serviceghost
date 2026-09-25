/** Attribution field names persisted through session + scorecard submit. */

export const ATTRIBUTION_FIELDS = [
  'first_touch_source',
  'first_touch_medium',
  'first_touch_campaign',
  'first_touch_content',
  'first_touch_term',
  'latest_touch_source',
  'latest_touch_medium',
  'latest_touch_campaign',
  'latest_touch_content',
  'latest_touch_term',
  'landing_page',
  'referrer',
  'trade',
  'geo',
  'problem',
  'scorecard_variant',
  'visitor_id',
  'session_id',
] as const

export type AttributionField = (typeof ATTRIBUTION_FIELDS)[number]

export type Attribution = Partial<Record<AttributionField, string>>

export const ATTRIBUTION_STORAGE_KEY = 'sg_attribution_v1'
export const VISITOR_STORAGE_KEY = 'sg_visitor_id'
export const SESSION_STORAGE_KEY = 'sg_session_id'

export function emptyAttribution(): Attribution {
  return {}
}

export function pickAttributionFromRecord(
  source: Record<string, FormDataEntryValue | string | null | undefined>
): Attribution {
  const out: Attribution = {}
  for (const key of ATTRIBUTION_FIELDS) {
    const raw = source[key]
    if (typeof raw === 'string' && raw.trim()) {
      out[key] = raw.trim().slice(0, 500)
    }
  }
  return out
}

export function attributionFromSearchParams(
  params: URLSearchParams,
  meta: { landingPage?: string; referrer?: string }
): Attribution {
  const utm = {
    source: params.get('utm_source') || params.get('source') || '',
    medium: params.get('utm_medium') || params.get('medium') || '',
    campaign: params.get('utm_campaign') || params.get('campaign') || '',
    content: params.get('utm_content') || '',
    term: params.get('utm_term') || '',
  }
  const next: Attribution = {}
  if (utm.source) next.latest_touch_source = utm.source
  if (utm.medium) next.latest_touch_medium = utm.medium
  if (utm.campaign) next.latest_touch_campaign = utm.campaign
  if (utm.content) next.latest_touch_content = utm.content
  if (utm.term) next.latest_touch_term = utm.term
  if (params.get('trade')) next.trade = params.get('trade') || undefined
  if (params.get('geo')) next.geo = params.get('geo') || undefined
  if (params.get('problem')) next.problem = params.get('problem') || undefined
  if (meta.landingPage) next.landing_page = meta.landingPage
  if (meta.referrer) next.referrer = meta.referrer
  return next
}

export function mergeAttribution(existing: Attribution, incoming: Attribution): Attribution {
  const merged: Attribution = { ...existing }
  const firstKeys = [
    'first_touch_source',
    'first_touch_medium',
    'first_touch_campaign',
    'first_touch_content',
    'first_touch_term',
    'landing_page',
    'referrer',
    'visitor_id',
  ] as const

  for (const key of firstKeys) {
    if (!merged[key] && incoming[key]) merged[key] = incoming[key]
  }

  if (!merged.first_touch_source && incoming.latest_touch_source) {
    merged.first_touch_source = incoming.latest_touch_source
    merged.first_touch_medium = incoming.latest_touch_medium
    merged.first_touch_campaign = incoming.latest_touch_campaign
    merged.first_touch_content = incoming.latest_touch_content
    merged.first_touch_term = incoming.latest_touch_term
  }

  for (const key of [
    'latest_touch_source',
    'latest_touch_medium',
    'latest_touch_campaign',
    'latest_touch_content',
    'latest_touch_term',
    'trade',
    'geo',
    'problem',
    'scorecard_variant',
    'session_id',
  ] as const) {
    if (incoming[key]) merged[key] = incoming[key]
  }

  return merged
}

export function formatAttributionNotes(attrs: Attribution): string {
  const entries = ATTRIBUTION_FIELDS.filter((k) => attrs[k]).map((k) => `${k}=${attrs[k]}`)
  return entries.length ? `attribution: ${entries.join(' | ')}` : ''
}
