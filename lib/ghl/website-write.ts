import { sql } from 'drizzle-orm'
import { db } from '@/db'

/** The private queue trigger recognizes only real production form transactions.
 * Local, preview and ordinary backoffice inserts retain their existing behavior.
 */
export async function websiteFormWrite<T>(
  save: (writer: Pick<typeof db, 'insert' | 'update'>) => PromiseLike<T>,
  provenance: 'production' | 'confirmed_opt_in' = 'production',
): Promise<T> {
  if (process.env.VERCEL_ENV !== 'production') return save(db)
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('serviceghost.website_form_write',${provenance},true)`)
    return save(tx)
  })
}
