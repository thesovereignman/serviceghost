/** GoHighLevel Lead Connector API v2 helpers (SG sales location). */

export const GHL_API_BASE = 'https://services.leadconnectorhq.com'

export type GhlCustomField = {
  id?: string
  key?: string
  fieldValue?: string | number | boolean
  field_value?: string | number | boolean
}

export type GhlUpsertContactBody = {
  locationId: string
  firstName?: string | null
  lastName?: string | null
  name?: string | null
  email?: string | null
  phone?: string | null
  address1?: string | null
  city?: string | null
  state?: string | null
  postalCode?: string | null
  website?: string | null
  companyName?: string | null
  customFields?: GhlCustomField[]
  /** Prefer omit — upsert overwrites all tags. Use addTags instead. */
  tags?: string[]
}

export type GhlContact = {
  id: string
  locationId?: string
  name?: string
  phone?: string
  email?: string
  tags?: string[]
}

function requireSalesConfig(): { token: string; locationId: string } {
  const token = process.env.GHL_PIT_TOKEN
  const locationId = process.env.GHL_LOCATION_ID
  if (!token || !locationId) {
    throw new Error('GHL_PIT_TOKEN and GHL_LOCATION_ID must be set for sales sync')
  }
  return { token, locationId }
}

export function isGhlSyncEnabled(): boolean {
  return (
    process.env.GHL_SYNC_ENABLED === 'true' &&
    Boolean(process.env.GHL_PIT_TOKEN) &&
    Boolean(process.env.GHL_LOCATION_ID)
  )
}

async function ghlFetch<T>(
  path: string,
  init: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token: overrideToken, ...rest } = init
  const token = overrideToken ?? requireSalesConfig().token
  const res = await fetch(`${GHL_API_BASE}${path}`, {
    ...rest,
    headers: {
      Authorization: `Bearer ${token}`,
      Version: 'v3',
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(rest.headers ?? {}),
    },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`GHL ${path} ${res.status}: ${text.slice(0, 400)}`)
  }
  return (await res.json()) as T
}

export async function upsertContact(
  body: Omit<GhlUpsertContactBody, 'locationId'> & { locationId?: string }
): Promise<GhlContact> {
  const { locationId } = requireSalesConfig()
  // Strip tags — upsert replaces all contact tags when tags is present.
  const { tags: _tags, ...rest } = body
  const payload: GhlUpsertContactBody = {
    ...rest,
    locationId: body.locationId ?? locationId,
  }
  const data = await ghlFetch<{ contact: GhlContact } | GhlContact>('/contacts/upsert', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  if (data && typeof data === 'object' && 'contact' in data && data.contact) {
    return data.contact
  }
  return data as GhlContact
}

export async function addTags(contactId: string, tags: string[]): Promise<void> {
  if (!tags.length) return
  await ghlFetch(`/contacts/${encodeURIComponent(contactId)}/tags`, {
    method: 'POST',
    body: JSON.stringify({ tags }),
  })
}

export async function createTask(input: {
  contactId: string
  title: string
  body?: string
  assignedTo?: string
  dueDate?: string
}): Promise<{ id?: string }> {
  const dueDate = input.dueDate ?? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  const data = await ghlFetch<{ task?: { id?: string }; id?: string }>(
    `/contacts/${encodeURIComponent(input.contactId)}/tasks`,
    {
      method: 'POST',
      body: JSON.stringify({
        title: input.title,
        body: input.body,
        dueDate,
        completed: false,
        assignedTo: input.assignedTo,
      }),
    }
  )
  return { id: data.task?.id ?? data.id }
}
