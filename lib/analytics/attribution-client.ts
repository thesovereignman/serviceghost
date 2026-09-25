'use client'

import {
  ATTRIBUTION_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  VISITOR_STORAGE_KEY,
  attributionFromSearchParams,
  mergeAttribution,
  type Attribution,
} from '@/lib/analytics/attribution'

function readJson(key: string, store: Storage): Attribution {
  try {
    const raw = store.getItem(key)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Attribution
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

// Every storage access can throw (for example SecurityError when the browser
// blocks site data). AttributionCapture runs these on every page from the root
// layout, so a throw would reach app/global-error and blank the whole site.
// Attribution is best effort: on any storage failure return what we have.

function id(store: Storage, key: string): string {
  const existing = store.getItem(key)
  if (existing) return existing
  const next = crypto.randomUUID()
  store.setItem(key, next)
  return next
}

export function getClientAttribution(): Attribution {
  if (typeof window === 'undefined') return {}
  try {
    return readJson(ATTRIBUTION_STORAGE_KEY, window.localStorage)
  } catch {
    return {}
  }
}

export function persistClientAttribution(patch: Attribution = {}): Attribution {
  if (typeof window === 'undefined') return patch
  try {
    const visitor_id = id(window.localStorage, VISITOR_STORAGE_KEY)
    const session_id = id(window.sessionStorage, SESSION_STORAGE_KEY)
    const existing = readJson(ATTRIBUTION_STORAGE_KEY, window.localStorage)
    const fromUrl = attributionFromSearchParams(new URLSearchParams(window.location.search), {
      landingPage: `${window.location.pathname}${window.location.search}`,
      referrer: document.referrer || undefined,
    })
    const merged = mergeAttribution(existing, {
      visitor_id,
      session_id,
      ...fromUrl,
      ...patch,
    })
    window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(merged))
    return merged
  } catch {
    return patch
  }
}

export function setFunnelContext(ctx: Pick<Attribution, 'trade' | 'geo' | 'problem' | 'scorecard_variant'>) {
  persistClientAttribution(ctx)
}

export function utmQueryFromAttribution(attrs: Attribution): string {
  const params = new URLSearchParams()
  if (attrs.latest_touch_source || attrs.first_touch_source) {
    params.set('utm_source', attrs.latest_touch_source || attrs.first_touch_source || '')
  }
  if (attrs.latest_touch_medium || attrs.first_touch_medium) {
    params.set('utm_medium', attrs.latest_touch_medium || attrs.first_touch_medium || '')
  }
  if (attrs.latest_touch_campaign || attrs.first_touch_campaign) {
    params.set('utm_campaign', attrs.latest_touch_campaign || attrs.first_touch_campaign || '')
  }
  if (attrs.latest_touch_content || attrs.first_touch_content) {
    params.set('utm_content', attrs.latest_touch_content || attrs.first_touch_content || '')
  }
  if (attrs.latest_touch_term || attrs.first_touch_term) {
    params.set('utm_term', attrs.latest_touch_term || attrs.first_touch_term || '')
  }
  if (attrs.trade) params.set('trade', attrs.trade)
  if (attrs.geo) params.set('geo', attrs.geo)
  if (attrs.problem) params.set('problem', attrs.problem)
  // No visitor id: this query goes to the third-party GHL booking widget, and
  // client_reference_id is a Stripe parameter name GHL does not use.
  return params.toString()
}
