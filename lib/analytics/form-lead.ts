import { headers } from 'next/headers'
import { requestHasOptionalTrackingConsent } from '@/lib/analytics/consent-server'
import { firstTouchEventProps, sessionAttributionProps, parseFirstTouch, readFirstTouchCookie } from '@/lib/analytics/first-touch'
import { captureIdentifiedServerEvent, parseVisitorDistinctId, parseVisitorSessionId } from '@/lib/analytics/posthog-server'

const FORM_PAGES = {
  contact_submitted: '/contact',
  waitlist_submitted: '/waitlist',
  roof_estimate_submitted: '/tools/roof-estimate',
} as const

/** Call only after the insert returns a lead. Optional capture must not change the form response. */
export async function capturePersistedFormLead(
  event: keyof typeof FORM_PAGES,
  leadId: string,
  form: FormData,
  outcome: Record<string, string | number> = {},
) {
  try {
    if (!(await requestHasOptionalTrackingConsent())) return
    const firstTouch = readFirstTouchCookie((await headers()).get('cookie') ?? '')
    const sessionId = parseVisitorSessionId(form.get('ph_session_id'))
    await captureIdentifiedServerEvent({
      leadId, event,
      visitorDistinctId: parseVisitorDistinctId(form.get('ph_distinct_id')),
      properties: {
        ...outcome,
        lead_id: leadId,
        $session_id: sessionId,
        $current_url: 'https://serviceghost.ai' + FORM_PAGES[event],
        ...sessionAttributionProps(sessionId ? parseFirstTouch(form.get('ph_session_campaign')) : null),
        ...firstTouchEventProps(firstTouch),
      },
    })
  } catch {
    console.warn('[marketing-lead] optional PostHog delivery failed', { event })
  }
}
