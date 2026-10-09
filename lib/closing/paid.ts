/**
 * Paid-unlock stub. No Stripe webhook in this PR.
 * `?unlocked=1` is accepted only when a stored paid flag is true.
 */

export async function leadHasPaidUnlock(leadId: string): Promise<boolean> {
  try {
    const { eq } = await import('drizzle-orm')
    const { db } = await import('@/db')
    const { leads } = await import('@/db/schema')
    const [row] = await db
      .select({ reportUnlocked: leads.reportUnlocked })
      .from(leads)
      .where(eq(leads.id, leadId))
      .limit(1)
    return row?.reportUnlocked === true
  } catch {
    return false
  }
}

export async function isFullReportUnlocked(
  leadId: string,
  unlockedQuery: string | null | undefined
): Promise<boolean> {
  if (unlockedQuery !== '1') return false
  return leadHasPaidUnlock(leadId)
}
