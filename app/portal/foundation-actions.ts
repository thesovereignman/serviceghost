'use server'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { saveFoundation, confirmFoundation } from '@/lib/platform/foundation-repository'
import { parseFoundationForm } from '@/lib/platform/foundation-form'
import { formNumber, formText } from '@/lib/platform/decision-form'
import { DecisionError } from '@/lib/platform/decisions'

export async function foundationAction(data: FormData) {
  try {
    if (!process.env.SG_PLATFORM_URL || (await headers()).get('origin') !== new URL(process.env.SG_PLATFORM_URL).origin) throw new DecisionError('forbidden', 'Open the private workspace to make changes')
    const tenantId = z.string().uuid().parse(formText(data, 'tenantId'))
    const expectedVersion = formNumber(data, 'expectedVersion')
    const mode = z.enum(['save', 'confirm']).parse(formText(data, 'mode'))
    if (mode === 'confirm') {
      if (formText(data, 'acknowledge') !== 'yes') throw new DecisionError('invalid', 'Acknowledge the facts and remaining gaps before confirming')
      await confirmFoundation({ tenantId, expectedVersion, contentHash: formText(data, 'contentHash') })
    } else await saveFoundation({ tenantId, expectedVersion }, parseFoundationForm(data))
    revalidatePath(`/portal/${tenantId}/foundation`)
    revalidatePath(`/portal/${tenantId}`)
    return { ok: true as const }
  } catch (error) {
    const message = error instanceof DecisionError ? error.message : error instanceof z.ZodError ? error.issues.slice(0, 4).map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ') : 'Unable to save securely. No success has been confirmed.'
    return { ok: false as const, message }
  }
}
