'use server'

import { after } from 'next/server'
import { z } from 'zod'
import { websiteFormWrite } from '@/lib/ghl/website-write'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { verifiedLeadEmail } from '@/lib/email/guard'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { readMetaRequestContext, sendConfirmedMetaEvent } from '@/lib/analytics/meta-server'
import { capturePersistedFormLead } from '@/lib/analytics/form-lead'
import {
  evaluateEarlyGate,
  evaluateEmailRateLimit,
  isPreviewDeploy,
  scoreLeadContent,
} from '@/lib/leads/spam-gate'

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
  const early = await evaluateEarlyGate(formData)
  if (early.decision === 'drop') return { status: 'success' }
  if (early.decision === 'retry') return { status: 'error', error: early.error }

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

  const emailGate = await evaluateEmailRateLimit(email)
  if (emailGate.decision === 'drop') return { status: 'success' }

  const content = scoreLeadContent({
    message,
    name: `${firstName} ${lastName}`,
    company,
  })
  const status = content.status

  if (isPreviewDeploy()) {
    return { status: 'success' }
  }

  let insertedLeadId: string | undefined
  try {
    const values = {
      name: `${firstName} ${lastName}`,
      email,
      phone: phone ?? null,
      businessName: company,
      businessType: businessType ?? null,
      notes: message ?? null,
      source: 'contact' as const,
      status,
    }
    const insert = (writer: Pick<typeof db, 'insert' | 'update'>) => writer.insert(leads).values(values).returning()
    const [lead] = status === 'spam' ? await insert(db) : await websiteFormWrite(insert)

    if (lead && status !== 'spam') {
      insertedLeadId = lead.id
      let metaContext = null
      try {
        metaContext = await readMetaRequestContext()
      } catch {
        console.warn('[contact-lead] optional Meta context unavailable')
      }
      after(async () => {
        await capturePersistedFormLead('contact_submitted', lead.id, formData)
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
      after(async () => { await syncMarketingLeadToGhl(lead) })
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
