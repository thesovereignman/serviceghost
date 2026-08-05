'use server'

import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'

const scorecardSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120).trim(),
  email: z.string().email('That email doesn’t look right').max(200).trim(),
  website: z
    .string()
    .min(3, 'Website URL is required')
    .max(300)
    .trim()
    .transform((v) => (v.startsWith('http') ? v : `https://${v}`)),
  trade: z.string().max(80).trim().optional(),
  phone: z.string().max(40).trim().optional(),
})

export type ScorecardState =
  | { status: 'success' }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitScorecard(
  _prev: ScorecardState,
  formData: FormData
): Promise<ScorecardState> {
  if (formData.get('company_website')) {
    return { status: 'success' }
  }

  const parsed = scorecardSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    website: formData.get('website'),
    trade: formData.get('trade') || undefined,
    phone: formData.get('phone') || undefined,
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'A couple of fields need attention.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { name, email, website, trade, phone } = parsed.data

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        phone: phone ?? null,
        websiteUrl: website,
        businessType: trade ?? null,
        notes: 'Job Leak Scorecard request',
        source: 'scorecard',
      })
      .returning()

    if (lead) await notifyNewLead(lead)
  } catch (err) {
    console.error('[scorecard] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success' }
}
