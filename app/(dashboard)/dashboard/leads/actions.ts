'use server'

import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { isAuthenticated } from '@/lib/auth/password'

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['new', 'contacted', 'won', 'lost']),
})

export type UpdateLeadResult = { success: true } | { success: false; error: string }

export async function updateLeadStatus(input: unknown): Promise<UpdateLeadResult> {
  if (!(await isAuthenticated())) return { success: false, error: 'Unauthorized' }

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
