'use server'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createDecision, reviseDecision, transitionDecision } from '@/lib/platform/decision-repository'
import { DecisionError } from '@/lib/platform/decisions'
import { formInstant, formNumber, formText, parseDecisionForm } from '@/lib/platform/decision-form'

async function assertOrigin() {
  const origin = (await headers()).get('origin')
  if (!process.env.SG_PLATFORM_URL || origin !== new URL(process.env.SG_PLATFORM_URL).origin) {
    throw new DecisionError('forbidden', 'Open the private workspace to make changes')
  }
}
function errorResult(error: unknown): { ok: false; message: string } {
  if (error instanceof DecisionError) return { ok: false, message: error.message }
  if (error instanceof z.ZodError) return { ok: false, message: error.issues.slice(0, 4).map((issue) => `${issue.path.join('.') || 'Form'}: ${issue.message}`).join('; ') }
  return { ok: false, message: 'Unable to save securely. Please retry; no success has been confirmed.' }
}

export async function saveDecisionAction(data: FormData) {
  try {
    await assertOrigin()
    const tenantId = z.string().uuid().parse(formText(data, 'tenantId'))
    const decisionId = formText(data, 'decisionId')
    const brief = parseDecisionForm(data)
    let savedId: string
    if (decisionId) {
      await reviseDecision({ tenantId, decisionId, version: formNumber(data, 'version') }, brief)
      savedId = decisionId
    } else savedId = await createDecision(tenantId, brief)
    revalidatePath(`/portal/${tenantId}`)
    revalidatePath(`/portal/${tenantId}/decisions/${savedId}`)
    return { ok: true as const, href: `/portal/${tenantId}/decisions/${savedId}` }
  } catch (error) { return errorResult(error) }
}

export async function transitionDecisionAction(data: FormData) {
  try {
    await assertOrigin()
    const tenantId = z.string().uuid().parse(formText(data, 'tenantId'))
    const decisionId = z.string().uuid().parse(formText(data, 'decisionId'))
    const to = formText(data, 'to')
    if (to === 'approved' && formText(data, 'acknowledge') !== 'yes') {
      throw new DecisionError('invalid', 'Confirm you reviewed this version and its limits')
    }
    await transitionDecision({
      tenantId, decisionId, version: formNumber(data, 'version'), to,
      contentHash: formText(data, 'contentHash'), note: formText(data, 'note'),
      review: to === 'reviewed' ? {
        observedAt: formInstant(data, 'observedAt'),
        actual: formText(data, 'actual') === '' ? null : formNumber(data, 'actual'),
        ...Object.fromEntries(['source', 'outcome', 'explanation', 'confounders', 'lesson', 'nextMove'].map((key) => [key, formText(data, key)])),
      } : undefined,
    })
    revalidatePath(`/portal/${tenantId}`)
    revalidatePath(`/portal/${tenantId}/decisions/${decisionId}`)
    return { ok: true as const }
  } catch (error) { return errorResult(error) }
}
