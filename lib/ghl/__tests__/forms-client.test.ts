import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { GROWTHOS_COMPANY, GROWTHOS_LOCATION } from '@/lib/analytics/booking/calendar'
import { deliverFormContact, verifyFormsDestination, formFieldTypes } from '../forms-client'

const lead = {
  lead_id: 'form-row',
  name: 'Owner',
  email: 'owner@example.test',
  source: 'contact',
  business_name: null,
  phone: null,
  website_url: null,
  business_type: null,
}
const fields = Object.entries(formFieldTypes).map(([fieldKey, dataType], n) => ({
  id: 'growthos-field-' + n,
  locationId: GROWTHOS_LOCATION,
  model: 'contact',
  dataType,
  fieldKey,
  picklistOptions: ['built', 'sent', 'opened', 'paid', 'delivered'],
}))
const post = vi.fn()
const fetcher = vi.fn()
function api(companyId = GROWTHOS_COMPANY, contactLocation = GROWTHOS_LOCATION) {
  fetcher.mockImplementation(async (input: string, init: RequestInit) => {
    const { pathname, search } = new URL(input)
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer test-dedicated')
    if (init.method === 'POST') post(pathname, JSON.parse(String(init.body)))
    if (pathname === '/locations/' + GROWTHOS_LOCATION)
      return Response.json({ location: { id: GROWTHOS_LOCATION, companyId } })
    if (pathname.endsWith('/customFields') && search === '?model=contact')
      return Response.json({ customFields: fields })
    if (pathname === '/contacts/upsert')
      return Response.json({
        contact: {
          id: 'growthos-contact',
          locationId: contactLocation,
          email: lead.email,
          tags: ['Existing Tag'],
        },
      })
    if (pathname === '/contacts/growthos-contact/tags')
      return Response.json({ tags: ['existing tag', 'contact form'] })
    throw Error('Unexpected mock request ' + pathname)
  })
}
beforeEach(() => {
  vi.clearAllMocks()
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.stubEnv('GROWTHOS_SERVICEGHOST_FORMS_PIT', 'test-dedicated')
  vi.stubEnv('GHL_PIT_TOKEN', 'forbidden-legacy')
  vi.stubGlobal('fetch', fetcher)
  api()
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})
describe('GrowthOS website forms', () => {
  it('only uses scoped ids and additive tags on the verified destination', async () => {
    const ids = await verifyFormsDestination()
    expect(await deliverFormContact(lead, {}, [], ids)).toBe('growthos-contact')
    expect(post.mock.calls).toEqual([
      [
        '/contacts/upsert',
        {
          locationId: GROWTHOS_LOCATION,
          name: lead.name,
          email: lead.email,
          customFields: [{ id: ids.get('contact.hub_lead_id'), fieldValue: lead.lead_id }],
        },
      ],
      ['/contacts/growthos-contact/tags', { tags: ['serviceghost.ai', 'sg-prospect', 'Contact Form'] }],
    ])
  })
  it('fails closed before number, name, email or contact fields can leave for the wrong company', async () => {
    api('another-company')
    await expect(verifyFormsDestination()).rejects.toThrow('wrong_growthos_location')
    expect(post).not.toHaveBeenCalled()
  })
  it('does not substitute legacy credentials or use a differently scoped contact for tags', async () => {
    vi.stubEnv('GROWTHOS_SERVICEGHOST_FORMS_PIT', '')
    await expect(verifyFormsDestination()).rejects.toThrow('forms_credentials_unavailable')
    expect(fetcher).not.toHaveBeenCalled()
    vi.stubEnv('GROWTHOS_SERVICEGHOST_FORMS_PIT', 'test-dedicated')
    api(GROWTHOS_COMPANY, 'old-agency-location')
    await expect(deliverFormContact(lead, {}, [], await verifyFormsDestination())).rejects.toThrow(
      'wrong_contact_response',
    )
    expect(post.mock.calls.map(([p]) => p)).toEqual(['/contacts/upsert'])
  })
  it('does not drop a requested missing field or use mismatched IDs', async () => {
    const ids = await verifyFormsDestination()
    ids.delete('contact.hub_lead_id')
    await expect(deliverFormContact(lead, {}, [], ids)).rejects.toThrow('missing_field_hub_lead_id')
    expect(post).not.toHaveBeenCalled()
  })
  it('distinguishes homeowner estimate from contractor outreach and never sets marketing permissions', async () => {
    const ids = await verifyFormsDestination()
    await deliverFormContact({ ...lead, source: 'roof-estimate' }, {}, [], ids)
    expect(post.mock.calls[1][1].tags).toEqual(['serviceghost.ai', 'Roof Estimate'])
    expect(post.mock.calls[0][1]).not.toHaveProperty('dnd')
    expect(post.mock.calls[0][1]).not.toHaveProperty('notes')
  })
})
