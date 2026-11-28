'use server'

import { after } from 'next/server'
import { headers } from 'next/headers'
import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { verifiedLeadEmail } from '@/lib/email/guard'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { readMetaRequestContext, sendConfirmedMetaEvent } from '@/lib/analytics/meta-server'
import { requestHasOptionalTrackingConsent } from '@/lib/analytics/consent-server'
import { firstTouchEventProps, sessionAttributionProps, parseFirstTouch, readFirstTouchCookie } from '@/lib/analytics/first-touch'
import { captureIdentifiedServerEvent, parseVisitorDistinctId, parseVisitorSessionId } from '@/lib/analytics/posthog-server'

const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(80).trim(),
  lastName: z.string().min(1, 'Last name is required').max(80).trim(),
  email: z.string().email('That email doesn’t look right').max(200).trim(),
  company: z.string().min(1, 'Company is required').max(200).trim(),
  phone: z.string().max(40).trim().optional(),
  businessType: z.string().max(60).trim().optional(),
  message: z.string().max(3000).trim().optional(),
})

export type ContactLeadState =
  | { status: 'success'; leadId?: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitContactLead(
  _prev: ContactLeadState,
  formData: FormData
): Promise<ContactLeadState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get('company_website')) {
    return { status: 'success' }
  }

  const parsed = contactSchema.safeParse({
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    email: formData.get('email'),
    company: formData.get('company'),
    phone: formData.get('phone') || undefined,
    businessType: formData.get('businessType') || undefined,
    message: formData.get('message') || undefined,
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'A couple of fields need attention.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const verified = await verifiedLeadEmail(parsed.data.email)
  if (!verified.ok) {
    return { status: 'error', error: verified.error, fieldErrors: verified.fieldErrors }
  }

  const { firstName, lastName, company, phone, businessType, message } = parsed.data
  const email = verified.email

  let insertedLeadId: string | undefined
  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: `${firstName} ${lastName}`,
        email,
        phone: phone ?? null,
        businessName: company,
        businessType: businessType ?? null,
        notes: message ?? null,
        source: 'contact',
      })
      .returning()

    if (lead) {
      insertedLeadId = lead.id
      let metaContext = null
      try {
        metaContext = await readMetaRequestContext()
      } catch {
        console.warn('[contact-lead] optional Meta context unavailable')
      }
      after(async () => {
        try {
          if (await requestHasOptionalTrackingConsent()) {
            const firstTouch = readFirstTouchCookie((await headers()).get('cookie') ?? '')
            const sessionId = parseVisitorSessionId(formData.get('ph_session_id'))
            await captureIdentifiedServerEvent({
              leadId: lead.id,
              visitorDistinctId: parseVisitorDistinctId(formData.get('ph_distinct_id')),
              event: 'contact_submitted',
              properties: {
                lead_id: lead.id,
                $session_id: sessionId,
                $current_url: 'https://serviceghost.ai/contact',
                ...sessionAttributionProps(sessionId ? parseFirstTouch(formData.get('ph_session_campaign')) : null),
                ...firstTouchEventProps(firstTouch),
              },
            })
          }
        } catch {
          console.warn('[contact-lead] optional PostHog delivery failed')
        }
        try {
          if (!metaContext) return
          await sendConfirmedMetaEvent({
            eventName: 'Contact',
            sourceId: lead.id,
            email: lead.email,
            occurredAt: lead.createdAt,
            context: metaContext,
          })
        } catch {
          console.warn('[contact-lead] optional Meta delivery failed')
        }
      })
      try {
        await notifyNewLead(lead)
      } catch {
        console.warn('[contact-lead] notification failed after insert')
      }
      try {
        await syncMarketingLeadToGhl(lead)
      } catch {
        console.warn('[contact-lead] GHL sync failed after insert')
      }
    }
  } catch {
    console.error('[contact-lead] insert failed')
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success', leadId: insertedLeadId }
}
