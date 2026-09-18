'use server'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { authorizeCustomerConnection, revokeCustomerConnection } from '@/lib/platform/connection-repository'
import { formNumber, formText } from '@/lib/platform/decision-form'
import { DecisionError } from '@/lib/platform/decisions'

export async function changeConnectionAction(data: FormData) {
  try {
    if (!process.env.SG_PLATFORM_URL || (await headers()).get('origin') !== new URL(process.env.SG_PLATFORM_URL).origin) throw new DecisionError('forbidden', 'Open the private workspace to change connections')
    const tenantId = z.string().uuid().parse(formText(data, 'tenantId'))
    const expectedVersion = formNumber(data, 'expectedVersion')
    const mode = z.enum(['authorize', 'revoke']).parse(formText(data, 'mode'))
    if (formText(data, 'acknowledge') !== 'yes') throw new DecisionError('invalid', 'Explicitly acknowledge this connection change')
    if (mode === 'authorize') await authorizeCustomerConnection({ tenantId, expectedVersion, locationId: formText(data, 'locationId'), accessToken: formText(data, 'accessToken'), acknowledge: true })
    else await revokeCustomerConnection({ tenantId, expectedVersion })
    revalidatePath(`/portal/${tenantId}/connections`)
    return { ok: true as const }
  } catch (error) {
    // Never serialize provider input, credential values or ciphertext into errors.
    return { ok: false as const, message: error instanceof DecisionError ? error.message : error instanceof z.ZodError ? 'Check the location, token and connection version.' : 'Connection change could not be confirmed. Check vault configuration or retry after reloading.' }
  }
}
