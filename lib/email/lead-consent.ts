import { websiteFormWrite } from '@/lib/ghl/website-write'
import { and, eq, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { leads } from '@/db/schema'

/** True only after the visitor clicks the confirm link. Lookup failures hold marketing mail. */
export async function leadEmailConfirmed(leadId: string): Promise<boolean> {
  try {
    const [row] = await db
      .select({ emailConfirmedAt: leads.emailConfirmedAt })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1)
    return Boolean(row?.emailConfirmedAt)
  } catch {
    console.error('[email] confirmation lookup failed; holding marketing email', { leadId })
    return false
  }
}

export async function storeOptInJti(leadId: string, jti: string): Promise<boolean> {
  try {
    const updated = await db
      .update(leads)
      .set({ emailOptInJti: jti })
      .where(eq(leads.id, leadId))
      .returning({ id: leads.id })
    return updated.length > 0
  } catch {
    console.error('[email] could not store confirm token', { leadId })
    return false
  }
}

/** Single-use: only the matching unused token wins. */
export async function claimEmailConfirmation(leadId: string, jti: string): Promise<boolean> {
  const updated = await websiteFormWrite(
    (writer) =>
      writer
        .update(leads)
        .set({ emailConfirmedAt: new Date(), emailOptInJti: null })
        .where(and(eq(leads.id, leadId), eq(leads.emailOptInJti, jti), isNull(leads.emailConfirmedAt)))
        .returning({ id: leads.id }),
    'confirmed_opt_in',
  )
  return updated.length > 0
}

export async function markReceiptSent(leadId: string): Promise<void> {
  try {
    await db
      .update(leads)
      .set({ emailReceiptSentAt: new Date() })
      .where(and(eq(leads.id, leadId), isNull(leads.emailReceiptSentAt)))
  } catch {
    console.error('[email] could not record scorecard receipt', { leadId })
  }
}
