import { NextResponse } from 'next/server'
import { db } from '@/db'
import { scraperJobs } from '@/db/schema'
import { desc } from 'drizzle-orm'
import { isAuthenticated } from '@/lib/auth/password'

/**
 * Auth-gated endpoint used by the JobsTable client component to poll
 * for status updates while a scrape is in flight. Returns the same shape
 * as the server-rendered initial query, so the client can swap arrays
 * directly.
 *
 * The proxy already enforces auth on the page route, but route handlers
 * are reachable independently — re-check the cookie here.
 */
export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const jobs = await db
    .select()
    .from(scraperJobs)
    .orderBy(desc(scraperJobs.createdAt))
    .limit(50)

  return NextResponse.json({ jobs })
}
