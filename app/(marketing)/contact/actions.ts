'use server'

import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { leadFormIntake, overCapNote } from '@/lib/intake/lead-form'
import { errorSummary } from '@/lib/log/error-summary'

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
  | { status: 'success' }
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

  const { firstName, lastName, email, company, phone, businessType, message } = parsed.data
  // P6: per-IP and per-domain caps before a staff alert (lib/intake/lead-form.ts).
  const intake = await leadFormIntake('contact', email, '[contact-lead]')
  const capNote = overCapNote(intake)

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: `${firstName} ${lastName}`,
        email,
        phone: phone ?? null,
        businessName: company,
        businessType: businessType ?? null,
        notes: [message, capNote].filter(Boolean).join('\n') || null,
        source: 'contact',
      })
      .returning()

    if (lead && intake.outcome !== 'over_cap') {
      await notifyNewLead(lead)
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead)
    }
  } catch (err) {
    console.error('[contact-lead] insert failed', errorSummary(err))
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success' }
}
