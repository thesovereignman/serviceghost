import { db } from '@/db'
import {
  tenants,
  landingPages,
  landingPageSections,
  accountSignals,
  type Tenant,
  type LandingPageSection,
  type AccountSignal,
} from '@/db/schema'
import { and, asc, desc, eq } from 'drizzle-orm'

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  const rows = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, slug))
    .limit(1)
  return rows[0] ?? null
}

/**
 * Latest published landing page's sections, in render order.
 * Empty array when the tenant has no published page yet — the
 * renderer falls back to a default shell.
 */
export async function getPublishedSections(
  tenantId: string
): Promise<LandingPageSection[]> {
  const pages = await db
    .select({ id: landingPages.id })
    .from(landingPages)
    .where(
      and(eq(landingPages.tenantId, tenantId), eq(landingPages.status, 'published'))
    )
    .orderBy(desc(landingPages.version))
    .limit(1)
  const page = pages[0]
  if (!page) return []

  return db
    .select()
    .from(landingPageSections)
    .where(eq(landingPageSections.landingPageId, page.id))
    .orderBy(asc(landingPageSections.position))
}

export async function getOpenSignals(tenantId: string): Promise<AccountSignal[]> {
  return db
    .select()
    .from(accountSignals)
    .where(
      and(eq(accountSignals.tenantId, tenantId), eq(accountSignals.status, 'open'))
    )
    .orderBy(desc(accountSignals.detectedAt))
}
