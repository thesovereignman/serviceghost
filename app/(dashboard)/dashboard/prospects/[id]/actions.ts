'use server'

import { z } from 'zod'
import { db } from '@/db'
import { prospects, aiOutputs } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { isAuthenticated } from '@/lib/auth/password'
import type { ProspectStatus } from '@/types'

/**
 * The whitelist of editable AI output fields. Locked here so a malicious
 * caller can't pass an arbitrary column name and corrupt unrelated data.
 */
const EDITABLE_FIELDS = [
  'diagnosis',
  'siteBrief',
  'coldSubject',
  'coldMessage',
  'followUp1',
  'followUp2',
] as const
type EditableField = (typeof EDITABLE_FIELDS)[number]

const updateAiFieldSchema = z.object({
  prospectId: z.string().uuid(),
  field: z.enum(EDITABLE_FIELDS),
  value: z.string().max(5000),
})

const updateStatusSchema = z.object({
  prospectId: z.string().uuid(),
  status: z.enum([
    'sourced',
    'qualified',
    'generated',
    'reviewed',
    'sent',
    'replied',
    'closed',
    'dead',
  ] as const satisfies readonly ProspectStatus[]),
})

export type ActionResult = { ok: true } | { ok: false; error: string }

async function requireAuth(): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await isAuthenticated())) return { ok: false, error: 'Unauthorized' }
  return { ok: true }
}

/**
 * Inline-save an AI output field. Marks userEdited=true and appends the
 * diff to userEdits jsonb so we can audit which fields were rewritten.
 */
export async function updateAiField(input: unknown): Promise<ActionResult> {
  const auth = await requireAuth()
  if (!auth.ok) return auth

  const parsed = updateAiFieldSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Invalid input' }

  const { prospectId, field, value } = parsed.data

  const [existing] = await db
    .select()
    .from(aiOutputs)
    .where(eq(aiOutputs.prospectId, prospectId))
    .limit(1)

  if (!existing) {
    return { ok: false, error: 'No AI output exists for this prospect yet — generate it first.' }
  }

  const previousValue = (existing as Record<EditableField, string | null>)[field]
  if (previousValue === value) {
    // No-op — don't pollute the audit log with non-edits.
    return { ok: true }
  }

  // Merge the new diff into existing userEdits jsonb without losing prior history.
  const existingEdits = (existing.userEdits as Record<string, unknown>) ?? {}
  const updatedEdits = {
    ...existingEdits,
    [field]: {
      previous: previousValue,
      current: value,
      ts: new Date().toISOString(),
    },
  }

  await db
    .update(aiOutputs)
    .set({
      [field]: value,
      userEdited: true,
      userEdits: updatedEdits,
    })
    .where(eq(aiOutputs.prospectId, prospectId))

  revalidatePath(`/dashboard/prospects/${prospectId}`)
  return { ok: true }
}

/**
 * Move a prospect through the pipeline (qualified → reviewed → sent etc.).
 * Manually triggered by the operator from the detail page.
 */
export async function updateProspectStatus(input: unknown): Promise<ActionResult> {
  const auth = await requireAuth()
  if (!auth.ok) return auth

  const parsed = updateStatusSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Invalid input' }

  const { prospectId, status } = parsed.data

  await db.update(prospects).set({ status }).where(eq(prospects.id, prospectId))

  revalidatePath(`/dashboard/prospects/${prospectId}`)
  revalidatePath('/dashboard/prospects')
  revalidatePath('/dashboard')
  return { ok: true }
}
