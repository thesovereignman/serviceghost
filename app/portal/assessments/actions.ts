'use server'

import { revalidatePath } from 'next/cache'
import { operatorAssessmentAction as performAction } from '@/lib/assessment/repository'

export async function operatorAssessmentAction(input: unknown) {
  try {
    await performAction(input)
    revalidatePath('/portal/assessments')
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Action could not be completed' }
  }
}
