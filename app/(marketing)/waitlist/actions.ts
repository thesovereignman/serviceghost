'use server'

import { after } from 'next/server'
import { capturePersistedFormLead } from '@/lib/analytics/form-lead'
import { z } from 'zod'
import { websiteFormWrite } from '@/lib/ghl/website-write'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { verifiedLeadEmail } from '@/lib/email/guard'
import {
  evaluateEarlyGate,
  evaluateEmailRateLimit,
  isPreviewDeploy,
  scoreLeadContent,
} from '@/lib/leads/spam-gate'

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
  const early = await evaluateEarlyGate(formData)
  if (early.decision === 'drop') return { status: 'success', intent: 'waitlist' }
  if (early.decision === 'retry') return { status: 'error', error: early.error }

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

  const verified = await verifiedLeadEmail(parsed.data.email)
  if (!verified.ok) {
    return { status: 'error', error: verified.error, fieldErrors: verified.fieldErrors }
  }

  const { company, intent } = parsed.data
  const email = verified.email

  const emailGate = await evaluateEmailRateLimit(email)
  if (emailGate.decision === 'drop') return { status: 'success', intent }

  const content = scoreLeadContent({ name: company, company, message: company })
  const status = content.status

  if (isPreviewDeploy()) {
    return { status: 'success', intent }
  }

  try {
    const values = {
      name: company?.trim() || email.split('@')[0] || 'Waitlist',
      email,
      businessName: company?.trim() || null,
      notes:
        intent === 'claim-seat'
          ? 'Capacity claim — seats remaining this week'
          : 'Capacity waitlist — week full',
      source: (intent === 'claim-seat' ? 'capacity-claim' : 'waitlist') as 'capacity-claim' | 'waitlist',
      status,
    }
    const insert = (writer: Pick<typeof db, 'insert' | 'update'>) => writer.insert(leads).values(values).returning()
    const [lead] = status === 'spam' ? await insert(db) : await websiteFormWrite(insert)

    if (lead && status !== 'spam') {
      after(() => capturePersistedFormLead('waitlist_submitted', lead.id, formData, { intent }))
      try {
        await notifyNewLead(lead)
      } catch {
        console.warn('[waitlist] notification failed after insert')
      }
    }
  } catch (err) {
    console.error('[waitlist] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success', intent }
}
