import { z } from 'zod'
export type AssessmentContactInput = { caseId: string; email: string; name: string }
export type AssessmentContactOutcome = { status: 'matched'; contactId: string; locationId: string } | { status: 'unavailable' | 'failed' | 'uncertain'; error: string }
export function assessmentContactSyncEnabled(env: NodeJS.ProcessEnv = process.env) {
  return env.SG_ASSESSMENT_GHL_SYNC_ENABLED === 'true' && env.SG_ASSESSMENT_GHL_EMAIL_DEDUP_VERIFIED === 'true' && env.SG_ASSESSMENT_GHL_EMAIL_WORKFLOWS_DISABLED === 'true' && Boolean(env.GHL_PIT_TOKEN && env.GHL_LOCATION_ID && env.GHL_LOCATION_ID === env.SG_ASSESSMENT_GHL_LOCATION_ID)
}
/** Uses only the owner's supplied email and the verified sales location. No
 * scraped phone matching, contact overwrites, tag replacement, or GHL messaging.
 * The job persists a create-attempt boundary before calling this function. */
export async function syncAssessmentContact(input: AssessmentContactInput, request: typeof fetch = fetch, env: NodeJS.ProcessEnv = process.env): Promise<AssessmentContactOutcome> {
  if (!assessmentContactSyncEnabled(env)) return { status: 'unavailable', error: 'Sales contact sync is not verified and enabled' }
  const email = z.string().email().max(200).safeParse(input.email.toLowerCase())
  if (!email.success) return { status: 'failed', error: 'Invalid supplied email' }
  try {
    const response = await request('https://services.leadconnectorhq.com/contacts/upsert', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${env.GHL_PIT_TOKEN}`, Version: 'v3', 'Content-Type': 'application/json' },
      body: JSON.stringify({ locationId: env.GHL_LOCATION_ID, email: email.data }),
    })
    if (!response.ok) return { status: response.status >= 500 ? 'uncertain' : 'failed', error: `Sales contact request rejected (${response.status})` }
    const raw = await response.text()
    if (raw.length > 128_000) return { status: 'uncertain', error: 'Sales contact response exceeded limit' }
    const result = z.object({ contact: z.object({ id: z.string().min(1).max(200), locationId: z.string(), email: z.string().email() }) }).safeParse(JSON.parse(raw))
    if (!result.success || result.data.contact.locationId !== env.GHL_LOCATION_ID || result.data.contact.email.toLowerCase() !== email.data) return { status: 'uncertain', error: 'Sales contact identity needs review' }
    return { status: 'matched', contactId: result.data.contact.id, locationId: result.data.contact.locationId }
  } catch { return { status: 'uncertain', error: 'Sales contact acceptance unknown; reconcile before another create' } }
}
