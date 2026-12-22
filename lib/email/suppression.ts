import { eq } from 'drizzle-orm'
import { GetSuppressedDestinationCommand } from '@aws-sdk/client-sesv2'
import { db } from '@/db'
import { emailSuppressions } from '@/db/schema'
import { getSesClient } from '@/lib/email/ses-client'

export type SuppressionReason = 'hard_bounce' | 'unsubscribe' | 'complaint' | 'ses_suppression'

function normalized(email: string): string {
  return email.trim().toLowerCase()
}

export async function isLocallySuppressed(email: string, strict = false): Promise<boolean> {
  try {
    const [row] = await db
      .select({ id: emailSuppressions.id })
      .from(emailSuppressions)
      .where(eq(emailSuppressions.email, normalized(email)))
      .limit(1)
    return Boolean(row)
  } catch {
    if (strict) throw new Error('Email suppression check unavailable')
    console.error('[email] local suppression lookup failed')
    return false
  }
}

export async function rememberSuppression(
  email: string,
  reason: SuppressionReason,
  detail?: string
): Promise<void> {
  try {
    await db
      .insert(emailSuppressions)
      .values({ email: normalized(email), reason, detail: detail ?? null })
      .onConflictDoNothing({ target: emailSuppressions.email })
  } catch {
    console.error('[email] could not store suppression')
  }
}

function isNotFound(err: unknown): boolean {
  const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name) : ''
  return name === 'NotFoundException' || name === 'NotFound'
}

/** Account-level SES suppression. SES also blocks the send; this avoids attempting it. */
export async function isSesSuppressed(email: string, strict = false): Promise<boolean> {
  const client = getSesClient()
  if (!client) return false
  try {
    await client.send(new GetSuppressedDestinationCommand({ EmailAddress: normalized(email) }))
    await rememberSuppression(email, 'ses_suppression')
    return true
  } catch (err) {
    if (isNotFound(err)) return false
    if (strict) throw new Error('Provider suppression check unavailable')
    console.error('[email] SES suppression lookup failed')
    return false
  }
}

export async function isEmailSuppressed(email: string, strict = false): Promise<boolean> {
  if (await isLocallySuppressed(email, strict)) return true
  return isSesSuppressed(email, strict)
}

export function isSuppressedSendError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err ?? '')
  return /suppression list/i.test(message)
}
