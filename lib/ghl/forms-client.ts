import { GROWTHOS_COMPANY, GROWTHOS_LOCATION } from '@/lib/analytics/booking/calendar'
import { GHL_API_BASE } from './client'

export const formFieldTypes: Record<string, string> = {
  'contact.hub_lead_id': 'TEXT',
  'contact.business_type': 'TEXT',
  'contact.niche__trade': 'TEXT',
  'contact.scorecard_url': 'TEXT',
  'contact.scorecard_full_report_url': 'TEXT',
  'contact.job_capture_score': 'NUMERICAL',
  'contact.scorecard_biggest_leak': 'TEXT',
  'contact.scorecard_date': 'DATE',
  'contact.scorecard_97_stripe_link': 'TEXT',
  'contact.scorecard_stage': 'SINGLE_OPTIONS',
  'contact.scorecard_next_step': 'TEXT',
  'contact.sg_scorecard_score': 'TEXT',
  'contact.sg_scorecard_grade': 'TEXT',
  'contact.sg_scorecard_primary_leak': 'TEXT',
  'contact.sg_scorecard_finding_1': 'TEXT',
  'contact.sg_scorecard_finding_2': 'TEXT',
  'contact.sg_scorecard_finding_3': 'TEXT',
  'contact.sg_booking_link': 'TEXT',
}
type Field = {
  id: string
  fieldKey: string
  model?: string
  locationId?: string
  dataType: string
  picklistOptions?: string[]
}
export type FormLead = {
  lead_id: string
  name: string
  email: string
  phone: string | null
  website_url: string | null
  business_name: string | null
  business_type: string | null
  source: string
}
type ScopedContact = { id: string; locationId?: string; email?: string; tags?: string[] }
const stages = ['built', 'sent', 'opened', 'paid', 'delivered']

export class FormsError extends Error {}
export function safeFormsError(error: unknown) {
  return error instanceof FormsError ? error.message : 'request_failed'
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  const token = process.env.GROWTHOS_SERVICEGHOST_FORMS_PIT
  if (process.env.VERCEL_ENV !== 'production' || !token) throw new FormsError('forms_credentials_unavailable')
  const res = await fetch(GHL_API_BASE + path, {
    method: body === undefined ? 'GET' : 'POST',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(5500),
    headers: {
      Authorization: 'Bearer ' + token,
      Version: 'v3',
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  if (!res.ok) throw new FormsError('ghl_http_' + res.status)
  return res.json() as Promise<T>
}

export async function verifyFormsDestination() {
  const { location } = await request<{ location: { id: string; companyId: string } }>(
    '/locations/' + GROWTHOS_LOCATION,
  )
  if (location?.id !== GROWTHOS_LOCATION || location.companyId !== GROWTHOS_COMPANY)
    throw new FormsError('wrong_growthos_location')
  const data = await request<{ customFields: Field[] }>(
    '/locations/' + GROWTHOS_LOCATION + '/customFields?model=contact',
  )
  if (!Array.isArray(data.customFields)) throw new FormsError('invalid_custom_fields')
  const ids = new Map<string, string>()
  for (const field of data.customFields) {
    if (!Object.hasOwn(formFieldTypes, field.fieldKey)) continue
    if (
      ids.has(field.fieldKey) ||
      !field.id ||
      (field.model && field.model !== 'contact') ||
      (field.locationId && field.locationId !== GROWTHOS_LOCATION)
    )
      throw new FormsError('invalid_field_scope')
    if (field.dataType !== formFieldTypes[field.fieldKey]) continue
    if (
      field.fieldKey === 'contact.scorecard_stage' &&
      !stages.every((s) => field.picklistOptions?.includes(s))
    )
      continue
    ids.set(field.fieldKey, field.id)
  }
  return ids
}

const sourceTags: Record<string, string[]> = {
  assessment: ['sg-prospect', 'Assessment'],
  scorecard: ['sg-prospect', 'Assessment'],
  contact: ['sg-prospect', 'Contact Form'],
  waitlist: ['sg-prospect', 'Waitlist'],
  'capacity-claim': ['sg-prospect', 'Capacity Claim'],
  redesign: ['sg-prospect', 'Redesign Request'],
  'roof-estimate': ['Roof Estimate'],
  'roof-estimate-contractor': ['sg-prospect', 'Roof Estimate Contractor'],
}

export async function deliverFormContact(
  lead: FormLead,
  fields: Record<string, string | number>,
  tags: string[],
  ids: Map<string, string>,
) {
  if (!Object.hasOwn(sourceTags, lead.source)) throw new FormsError('unsupported_intake_source')
  const values: Record<string, string | number> = { ...fields, 'contact.hub_lead_id': lead.lead_id }
  if (lead.business_type) {
    values['contact.business_type'] = lead.business_type
    values['contact.niche__trade'] ??= lead.business_type
  }
  const customFields = Object.entries(values).map(([key, fieldValue]) => {
    const id = ids.get(key)
    if (!id)
      throw new FormsError(
        Object.hasOwn(formFieldTypes, key) ? 'missing_field_' + key.slice(8) : 'invalid_field_key',
      )
    return { id, fieldValue }
  })
  const result = await request<{ contact: ScopedContact }>('/contacts/upsert', {
    locationId: GROWTHOS_LOCATION,
    name: lead.name,
    email: lead.email,
    phone: lead.phone ?? undefined,
    website: lead.website_url ?? undefined,
    companyName: lead.business_name ?? lead.website_url ?? undefined,
    customFields,
  })
  const contact = result.contact
  if (!contact?.id || (contact.locationId && contact.locationId !== GROWTHOS_LOCATION))
    throw new FormsError('wrong_contact_response')
  // Some upsert responses omit locationId. Verify the returned contact before any follow-on write.
  const scoped =
    contact.locationId && contact.email
      ? contact
      : (await request<{ contact: ScopedContact }>('/contacts/' + encodeURIComponent(contact.id))).contact
  if (
    scoped?.id !== contact.id ||
    scoped.locationId !== GROWTHOS_LOCATION ||
    scoped.email?.trim().toLowerCase() !== lead.email.trim().toLowerCase()
  )
    throw new FormsError('wrong_contact_response')
  const existing = new Set((scoped.tags ?? []).map((t) => t.toLowerCase()))
  const missing = [...new Set(['serviceghost.ai', ...sourceTags[lead.source], ...tags])].filter(
    (t) => !existing.has(t.toLowerCase()),
  )
  if (missing.length)
    await request('/contacts/' + encodeURIComponent(contact.id) + '/tags', { tags: missing })
  return contact.id
}
