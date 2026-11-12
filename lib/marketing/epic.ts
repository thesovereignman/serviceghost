import {
  compactFirstTouch,
  FIRST_TOUCH_KEYS,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'

export const EPIC_THANKS_PATH = '/epic/thanks'
export const EPIC_ATTRIBUTION_DEFAULTS = {
  utm_source: 'epic_begins_podcast',
  utm_medium: 'podcast',
  utm_campaign: 'epic_begins_contra_costa_2026_11_12',
  landing_path: '/epic',
} as const

/** Current explicit campaign values win; reuse the existing PII-safe allowlist. */
export function buildEpicAttribution(
  explicit?: FirstTouchAttribution | null,
  firstTouch?: FirstTouchAttribution | null,
): FirstTouchAttribution {
  const current = compactFirstTouch(explicit)
  const prior = compactFirstTouch(firstTouch)
  const attribution: FirstTouchAttribution = { ...EPIC_ATTRIBUTION_DEFAULTS }
  for (const key of FIRST_TOUCH_KEYS) {
    const value = current?.[key] ?? prior?.[key]
    if (value) attribution[key] = value
  }
  return attribution
}

/** Durable fallback when the optional attribution-column migration is absent. */
export function epicAttributionNote(attribution: FirstTouchAttribution): string {
  const safe = buildEpicAttribution(attribution)
  return `EPIC listener campaign: ${JSON.stringify(safe)}`
}
