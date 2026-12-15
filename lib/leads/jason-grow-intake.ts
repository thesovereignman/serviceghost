import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { sendGrowTransactionalEmail } from '@/lib/email/grow-transactional'
import { getSesClient } from '@/lib/email/ses-client'
import { generateScorecardOptInEmail } from '@/lib/email/templates'
import { CONFIRM_TTL_SECONDS, emailTokenSecret, newTokenId, signPrivateConfirmToken } from '@/lib/email/tokens'
import { env } from '@/lib/env'

const source = 'jason-report-grow'
const deliveryFields = {
  id: leads.id, createdAt: leads.createdAt, jti: leads.emailOptInJti,
  confirmedAt: leads.emailConfirmedAt, deliveryId: leads.emailOptInDeliveryId,
}

async function reserve(websiteUrl: string, email: string) {
  return db.transaction(async tx => {
    const key = [source, websiteUrl, email].join('|')
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${key}, 0))`)
    const [pending] = await tx.select(deliveryFields).from(leads).where(and(
      eq(leads.source, source), eq(leads.websiteUrl, websiteUrl), eq(leads.email, email),
      gte(leads.createdAt, new Date(Date.now() - CONFIRM_TTL_SECONDS * 1000)),
    )).orderBy(desc(leads.createdAt)).limit(1)
    if (pending) return pending
    const [created] = await tx.insert(leads).values({
      name: 'there', email, websiteUrl, source, emailOptInJti: newTokenId(),
    }).returning(deliveryFields)
    return created
  })
}

export async function requestGrowConfirmation(host: string, email: string): Promise<void> {
  if (!getSesClient() && !env.RESEND_API_KEY) throw new Error('Confirmation delivery unavailable')
  const secret = emailTokenSecret()
  const websiteOrigin = `https://${host}`
  const lead = await reserve(websiteOrigin, email)
  if (lead.deliveryId || lead.confirmedAt) return
  // Resend remembers keys for 24h. After an ambiguous delivery, preserve its
  // original token until expiry instead of sending a duplicate outside that window.
  if (!lead.jti || Date.now() - lead.createdAt.getTime() >= 23 * 60 * 60 * 1000) {
    throw new Error('Unable to establish confirmation delivery')
  }
  const token = signPrivateConfirmToken({
    purpose: 'confirm', leadId: lead.id, email, jti: lead.jti, websiteOrigin,
    exp: Math.floor(lead.createdAt.getTime() / 1000) + CONFIRM_TTL_SECONDS,
  }, secret)
  const confirmUrl = new URL('/email/confirm', env.NEXT_PUBLIC_APP_URL)
  confirmUrl.searchParams.set('token', token)
  const message = generateScorecardOptInEmail({ name: 'there', email, website: host, confirmUrl: confirmUrl.href, fromJasonReport: true })
  const id = await sendGrowTransactionalEmail(email, message, `jason-grow-confirm-${lead.id}`)
  await db.update(leads).set({ emailOptInDeliveryId: id }).where(eq(leads.id, lead.id))
}
