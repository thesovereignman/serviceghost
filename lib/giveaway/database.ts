import 'server-only'
import postgres from 'postgres'

let client: ReturnType<typeof postgres> | undefined
export function giveawayDb() {
  const url = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL
  if (!url) throw new Error('Giveaway database is not configured')
  return client ??= postgres(url, { max: 3, prepare: false, connect_timeout: 8, idle_timeout: 20 })
}
export async function closeGiveawayDb() { await client?.end(); client = undefined }
