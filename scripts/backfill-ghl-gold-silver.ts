/**
 * Backfill Hub gold/silver prospects into SG sales GHL.
 *
 * Usage:
 *   GHL_SYNC_ENABLED=true GHL_PIT_TOKEN=... GHL_LOCATION_ID=... \
 *     npx tsx scripts/backfill-ghl-gold-silver.ts
 *
 * Optional: LIMIT=50 to cap rows.
 */
import { db } from '@/db'
import { prospects } from '@/db/schema'
import { and, inArray, isNotNull } from 'drizzle-orm'
import { syncQualifiedProspectToGhl } from '@/lib/ghl'

async function main() {
  const limit = Number(process.env.LIMIT ?? '200')
  const rows = await db
    .select({
      id: prospects.id,
      name: prospects.name,
      phone: prospects.phone,
      email: prospects.email,
      address: prospects.address,
      city: prospects.city,
      niche: prospects.niche,
      websiteUrl: prospects.websiteUrl,
      qualificationScore: prospects.qualificationScore,
      qualificationTier: prospects.qualificationTier,
    })
    .from(prospects)
    .where(
      and(
        inArray(prospects.qualificationTier, ['gold', 'silver']),
        isNotNull(prospects.phone)
      )
    )
    .limit(limit)

  console.log(`backfill candidates=${rows.length} limit=${limit}`)

  let synced = 0
  let skipped = 0
  let failed = 0

  for (const row of rows) {
    try {
      const result = await syncQualifiedProspectToGhl(row)
      if (result.synced) {
        synced++
        console.log('synced', row.id, result.contactId)
      } else {
        skipped++
        console.log('skipped', row.id, result.reason)
      }
    } catch (err) {
      failed++
      console.error('failed', row.id, err instanceof Error ? err.message : err)
    }
    // gentle pacing vs GHL burst limits
    await new Promise((r) => setTimeout(r, 150))
  }

  console.log(JSON.stringify({ synced, skipped, failed }, null, 2))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
