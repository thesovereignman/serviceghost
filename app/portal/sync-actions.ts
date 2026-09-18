'use server'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { formNumber, formText } from '@/lib/platform/decision-form'
import { DecisionError } from '@/lib/platform/decisions'
import { enqueueOpportunitySync } from '@/lib/platform/opportunity-sync'

/** Queues a read of the customer's own authorized CRM. The request key makes a
 * double submit or a retry after a lost response the same job, never a second
 * provider read. Collection itself runs in the worker, not in this request.
 */
export async function requestSyncAction(data: FormData) {
  try {
    if (!process.env.SG_PLATFORM_URL || (await headers()).get('origin') !== new URL(process.env.SG_PLATFORM_URL).origin) throw new DecisionError('forbidden', 'Open the private workspace to request a collection')
    const tenantId = z.string().uuid().parse(formText(data, 'tenantId'))
    const requestKey = z.string().uuid().parse(formText(data, 'requestKey'))
    const connectionVersion = formNumber(data, 'connectionVersion')
    await enqueueOpportunitySync({ tenantId, requestKey, connectionVersion })
    revalidatePath(`/portal/${tenantId}/connections`)
    return { ok: true as const }
  } catch (error) {
    return { ok: false as const, message: error instanceof DecisionError ? error.message : error instanceof z.ZodError ? 'Reload the page and request the collection again.' : 'The collection request could not be confirmed. Reload to check whether it was queued before retrying.' }
  }
}
