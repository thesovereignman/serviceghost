import { db } from '@/db'
import { tenants } from '@/db/schema'
import { eq } from 'drizzle-orm'

/**
 * Deterministic subdomain slug strategy with collision handling.
 *
 * 'Bowen Plumbing' → bowen-plumbing.serviceghost.dev
 * If taken → bowen-plumbing-2, then -3 … then a CRM-id fragment as the
 * final fallback so provisioning never hard-fails on naming.
 */

// Slugs that can never be tenant subdomains — they collide with the main
// app, infrastructure conventions, or path prefixes we route on.
export const RESERVED_SLUGS = new Set([
  'www',
  'app',
  'admin',
  'api',
  'dashboard',
  'login',
  'mail',
  'staging',
  'dev',
  't',
])

export function slugify(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63) // DNS label limit
}

async function slugTaken(slug: string): Promise<boolean> {
  const rows = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.slug, slug))
    .limit(1)
  return rows.length > 0
}

export async function generateUniqueSlug(
  name: string,
  crmAccountId?: string | null
): Promise<string> {
  let base = slugify(name)
  if (!base || RESERVED_SLUGS.has(base)) {
    base = base ? `${base}-co` : 'tenant'
  }

  if (!(await slugTaken(base))) return base

  for (let n = 2; n <= 9; n++) {
    const candidate = `${base}-${n}`
    if (!(await slugTaken(candidate))) return candidate
  }

  // Final fallback: CRM id fragment is unique per account by definition.
  const fragment = (crmAccountId ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(-6)
  return fragment ? `${base}-${fragment}` : `${base}-${Date.now().toString(36)}`
}
