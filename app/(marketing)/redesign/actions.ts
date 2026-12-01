'use server'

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
  const early = await evaluateEarlyGate(formData)
  if (early.decision === 'drop') return { status: 'success' }
  if (early.decision === 'retry') return { status: 'error', error: early.error }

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

  const verified = await verifiedLeadEmail(parsed.data.email)
  if (!verified.ok) {
    return { status: 'error', error: verified.error, fieldErrors: verified.fieldErrors }
  }

  const { name, websiteUrl, businessName, notes } = parsed.data
  const email = verified.email

  const emailGate = await evaluateEmailRateLimit(email)
  if (emailGate.decision === 'drop') return { status: 'success' }

  const content = scoreLeadContent({ message: notes, name, company: businessName })
  const status = content.status

  if (isPreviewDeploy()) {
    return { status: 'success' }
  }

  try {
    const values = {
      name,
      email,
      websiteUrl: normalizeUrl(websiteUrl),
      businessName: businessName ?? null,
      notes: notes ?? null,
      source: 'redesign' as const,
      status,
    }
    const insert = (writer: Pick<typeof db, 'insert' | 'update'>) => writer.insert(leads).values(values).returning()
    const [lead] = status === 'spam' ? await insert(db) : await websiteFormWrite(insert)

    if (lead && status !== 'spam') await notifyNewLead(lead)
  } catch (err) {
    console.error('[redesign-lead] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return { status: 'success' }
}
