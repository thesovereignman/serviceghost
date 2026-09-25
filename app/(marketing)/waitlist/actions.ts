'use server'

import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { leadFormIntake, overCapNote } from '@/lib/intake/lead-form'
import { errorSummary } from '@/lib/log/error-summary'

const waitlistSchema = z.object({
  email: z.string().email("That email doesn't look complete.").max(200).trim(),
  company: z.string().max(200).trim().optional(),
  intent: z.enum(['waitlist', 'claim-seat']).default('waitlist'),
})

export type WaitlistState =
  | { status: 'success'; intent: 'waitlist' | 'claim-seat' }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitWaitlist(
  _prev: WaitlistState,
  formData: FormData
): Promise<WaitlistState> {
  if (formData.get('company_website')) {
    return { status: 'success', intent: 'waitlist' }
  }

  const intentRaw = formData.get('intent')
  const parsed = waitlistSchema.safeParse({
    email: formData.get('email'),
    company: (formData.get('company') as string) || undefined,
    intent: intentRaw === 'claim-seat' ? 'claim-seat' : 'waitlist',
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'Check the email and try again.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { email, company, intent } = parsed.data
  // P6: per-IP and per-domain caps before a staff alert (lib/intake/lead-form.ts).
  const intake = await leadFormIntake('waitlist', email, '[waitlist]')
  const capNote = overCapNote(intake)

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: company?.trim() || email.split('@')[0] || 'Waitlist',
        email,
        businessName: company?.trim() || null,
        notes: [
          intent === 'claim-seat'
            ? 'Capacity claim — seats remaining this week'
            : 'Capacity waitlist — week full',
          capNote,
        ].filter(Boolean).join('\n'),
        source: intent === 'claim-seat' ? 'capacity-claim' : 'waitlist',
      })
      .returning()

    if (lead && intake.outcome !== 'over_cap') await notifyNewLead(lead)
  } catch (err) {
    console.error('[waitlist] insert failed', errorSummary(err))
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success', intent }
}
