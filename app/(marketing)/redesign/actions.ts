'use server'

import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { leadFormIntake, overCapNote } from '@/lib/intake/lead-form'
import { errorSummary } from '@/lib/log/error-summary'

const leadSchema = z.object({
  name: z.string().min(2, 'Tell us your name').max(120).trim(),
  email: z.string().email('That email doesn’t look right').max(200).trim(),
  websiteUrl: z.string().min(4, 'Enter your website address').max(300).trim(),
  businessName: z.string().max(200).trim().optional(),
  notes: z.string().max(2000).trim().optional(),
})

export type RedesignLeadState =
  | { status: 'success' }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

/** Prepend https:// when the visitor types a bare domain. */
function normalizeUrl(raw: string): string {
  if (/^https?:\/\//i.test(raw)) return raw
  return `https://${raw}`
}

export async function submitRedesignLead(
  _prev: RedesignLeadState,
  formData: FormData
): Promise<RedesignLeadState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get('company_website')) {
    return { status: 'success' }
  }

  const parsed = leadSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    websiteUrl: formData.get('websiteUrl'),
    businessName: formData.get('businessName') || undefined,
    notes: formData.get('notes') || undefined,
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'A couple of fields need attention.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { name, email, websiteUrl, businessName, notes } = parsed.data
  // P6: per-IP and per-domain caps before a staff alert (lib/intake/lead-form.ts).
  const intake = await leadFormIntake('redesign', email, '[redesign-lead]')
  const capNote = overCapNote(intake)

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        websiteUrl: normalizeUrl(websiteUrl),
        businessName: businessName ?? null,
        notes: [notes, capNote].filter(Boolean).join('\n') || null,
        source: 'redesign',
      })
      .returning()

    if (lead && intake.outcome !== 'over_cap') await notifyNewLead(lead)
  } catch (err) {
    console.error('[redesign-lead] insert failed', errorSummary(err))
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success' }
}
