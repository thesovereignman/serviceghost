'use server'

import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { leads } from '@/db/schema'
import {
  holdScorecardRun,
  retryScorecardRun,
  sendTeaserForRun,
} from '@/lib/scorecard/run'

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['new', 'contacted', 'won', 'lost']),
})

export type UpdateLeadResult = { success: true } | { success: false; error: string }

export async function updateLeadStatus(input: unknown): Promise<UpdateLeadResult> {
  const parsed = updateSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: 'Invalid input' }
  }

  const [updated] = await db
    .update(leads)
    .set({ status: parsed.data.status })
    .where(eq(leads.id, parsed.data.id))
    .returning({ id: leads.id })

  if (!updated) {
    return { success: false, error: 'Lead not found' }
  }

  revalidatePath('/dashboard/leads')
  return { success: true }
}

const runIdSchema = z.object({ runId: z.string().uuid() })

export async function sendScorecardTeaserAction(input: unknown) {
  const parsed = runIdSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Invalid run id' }

  const result = await sendTeaserForRun(parsed.data.runId)
  revalidatePath('/dashboard/leads')
  return result.ok ? { success: true } : { success: false, error: result.error }
}

export async function holdScorecardAction(input: unknown) {
  const parsed = runIdSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Invalid run id' }

  await holdScorecardRun(parsed.data.runId)
  revalidatePath('/dashboard/leads')
  return { success: true }
}

export async function retryScorecardAction(input: unknown) {
  const parsed = runIdSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Invalid run id' }

  await retryScorecardRun(parsed.data.runId)
  revalidatePath('/dashboard/leads')
  return { success: true }
}
