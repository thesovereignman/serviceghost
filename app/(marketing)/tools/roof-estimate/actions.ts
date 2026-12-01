'use server'

import { z } from 'zod'
import { websiteFormWrite } from '@/lib/ghl/website-write'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { verifiedLeadEmail } from '@/lib/email/guard'
import { after } from 'next/server'
import { capturePersistedFormLead } from '@/lib/analytics/form-lead'
import {
  evaluateEarlyGate,
  evaluateEmailRateLimit,
  isPreviewDeploy,
  scoreLeadContent,
} from '@/lib/leads/spam-gate'
import {
  estimateRoofReplacement,
  type Complexity,
  type Material,
  type SizeBand,
} from '@/lib/roof-estimate/pricing'

const leadSchema = z.object({
  name: z.string().min(1, 'Name helps the crew call the right person.').max(120).trim(),
  email: z.string().email('Need a real email for the estimate copy.').max(200).trim(),
  phone: z
    .string()
    .min(7, 'Phone so we can confirm the inspection window.')
    .max(40)
    .trim(),
  address: z.string().min(5, 'Street address for the job site.').max(300).trim(),
  sizeBand: z.enum(['cottage', 'typical', 'large', 'estate']),
  material: z.enum(['asphalt', 'architectural', 'metal']),
  complexity: z.enum(['simple', 'hip', 'complex']),
  stories: z.coerce.number().int().min(1).max(3),
  knownSquares: z.coerce.number().optional(),
  intent: z.enum(['homeowner', 'contractor']).default('homeowner'),
  website: z.string().max(300).optional(),
})

export type RoofEstimateLeadState =
  | {
      status: 'success'
      email: string
      low: number
      high: number
      intent: 'homeowner' | 'contractor'
    }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitRoofEstimateLead(
  _prev: RoofEstimateLeadState,
  formData: FormData
): Promise<RoofEstimateLeadState> {
  const early = await evaluateEarlyGate(formData)
  if (early.decision === 'drop') {
    return { status: 'success', email: 'ok', low: 0, high: 0, intent: 'homeowner' }
  }
  if (early.decision === 'retry') return { status: 'error', error: early.error }

  const rawSquares = formData.get('knownSquares')
  const parsed = leadSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    sizeBand: formData.get('sizeBand'),
    material: formData.get('material'),
    complexity: formData.get('complexity'),
    stories: formData.get('stories'),
    knownSquares:
      rawSquares === '' || rawSquares == null ? undefined : Number(rawSquares),
    intent: formData.get('intent') || 'homeowner',
    website: formData.get('website') || undefined,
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

  const data = { ...parsed.data, email: verified.email }
  const estimate = estimateRoofReplacement({
    sizeBand: data.sizeBand as SizeBand,
    material: data.material as Material,
    complexity: data.complexity as Complexity,
    stories: data.stories as 1 | 2 | 3,
    knownSquares: data.knownSquares,
  })

  const notes = [
    data.intent === 'contractor' ? 'CONTRACTOR waitlist / demo request' : 'Homeowner estimate lead',
    `Address: ${data.address}`,
    `Band: ${data.sizeBand} · ${data.material} · ${data.complexity} · ${data.stories} story`,
    data.knownSquares ? `Known squares: ${data.knownSquares}` : null,
    `Ballpark: $${estimate.low}–$${estimate.high} (confidence ${estimate.confidence})`,
  ]
    .filter(Boolean)
    .join('\n')

  const emailGate = await evaluateEmailRateLimit(data.email)
  if (emailGate.decision === 'drop') {
    return {
      status: 'success',
      email: data.email,
      low: estimate.low,
      high: estimate.high,
      intent: data.intent,
    }
  }

  const content = scoreLeadContent({ name: data.name, company: data.name, message: notes })
  const status = content.status

  if (isPreviewDeploy()) {
    return {
      status: 'success',
      email: data.email,
      low: estimate.low,
      high: estimate.high,
      intent: data.intent,
    }
  }

  try {
    const values = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      websiteUrl: data.website
        ? data.website.startsWith('http')
          ? data.website
          : `https://${data.website}`
        : null,
      businessName: data.intent === 'contractor' ? data.name : null,
      businessType: 'roofing',
      notes,
      source: (data.intent === 'contractor' ? 'roof-estimate-contractor' : 'roof-estimate') as
        | 'roof-estimate-contractor'
        | 'roof-estimate',
      status,
    }
    const insert = (writer: Pick<typeof db, 'insert' | 'update'>) => writer.insert(leads).values(values).returning()
    const [lead] = status === 'spam' ? await insert(db) : await websiteFormWrite(insert)

    if (lead && status !== 'spam') {
      after(() => capturePersistedFormLead('roof_estimate_submitted', lead.id, formData, {
        intent: data.intent,
        sizeBand: data.sizeBand,
        material: data.material,
        complexity: data.complexity,
        low: estimate.low,
        high: estimate.high,
        confidence: estimate.confidence,
      }))
      try {
        await notifyNewLead(lead)
      } catch {
        console.warn('[roof-estimate] notification failed after insert')
      }
    }
  } catch {
    console.error('[roof-estimate] insert failed')
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  return {
    status: 'success',
    email: data.email,
    low: estimate.low,
    high: estimate.high,
    intent: data.intent,
  }
}
