import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { timingSafeEqual } from 'node:crypto'
import { db } from '@/db'
import { tenants, webhookDeliveries } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { generateUniqueSlug } from '@/lib/tenants/slug'
import { createStarterLandingPage } from '@/lib/tenants/provision'

/**
 * CRM webhook receiver — tenant auto-provisioning.
 *
 * Point your CRM (HighLevel / HubSpot / etc.) at POST /api/crm-webhook
 * with a JSON payload matching the schema below. Flow:
 *
 *   1. Validate shared secret in constant time. 401 on mismatch.
 *   2. Log the raw delivery to webhook_deliveries (inspectable/replayable).
 *   3. Upsert the tenant by crm_account_id:
 *      - new account  → generate a unique subdomain slug, create the
 *        tenant, and provision a starter landing page.
 *      - known account → sync name/status/lastSyncedAt. Slug never
 *        changes automatically (links in the wild must not break).
 *
 * Like the Apify webhook, logic errors return 200 with ok:false so the
 * CRM doesn't retry-storm — failures live in webhook_deliveries.
 */

// CRM lifecycle values we accept; anything else is kept as-is on the
// existing tenant rather than guessing.
const TENANT_STATUSES = ['lead', 'active', 'paused', 'churn_risk', 'archived'] as const

const payloadSchema = z.object({
  secret: z.string().min(1),
  eventType: z.enum(['account.created', 'account.updated']),
  account: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    status: z.enum(TENANT_STATUSES).optional(),
    primaryDomain: z.string().optional(),
  }),
})

function constantTimeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

export async function POST(request: NextRequest) {
  // Optional env: the route is dormant (503) until the secret is set,
  // so deploys that haven't configured a CRM yet don't expose anything.
  const expected = process.env.CRM_WEBHOOK_SECRET
  if (!expected) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const parsed = payloadSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 })
  }
  const payload = parsed.data

  if (!constantTimeEqual(payload.secret, expected)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  // Never persist the shared secret alongside the payload log.
  const loggedPayload = { ...payload, secret: '[redacted]' }

  try {
    const existing = await db
      .select()
      .from(tenants)
      .where(eq(tenants.crmAccountId, payload.account.id))
      .limit(1)

    let tenantId: string
    let created = false
    let slug: string

    if (existing[0]) {
      tenantId = existing[0].id
      slug = existing[0].slug
      await db
        .update(tenants)
        .set({
          name: payload.account.name,
          ...(payload.account.status ? { status: payload.account.status } : {}),
          ...(payload.account.primaryDomain
            ? { primaryDomain: payload.account.primaryDomain }
            : {}),
          lastSyncedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(tenants.id, tenantId))
    } else {
      slug = await generateUniqueSlug(payload.account.name, payload.account.id)
      const [tenant] = await db
        .insert(tenants)
        .values({
          name: payload.account.name,
          slug,
          crmAccountId: payload.account.id,
          status: payload.account.status ?? 'lead',
          primaryDomain: payload.account.primaryDomain,
          lastSyncedAt: new Date(),
        })
        .returning()
      tenantId = tenant.id
      created = true
      await createStarterLandingPage(tenant)
    }

    await db.insert(webhookDeliveries).values({
      source: 'crm',
      eventType: payload.eventType,
      payload: loggedPayload,
      status: 'processed',
      tenantId,
    })

    console.log('[crm-webhook] processed', {
      eventType: payload.eventType,
      crmAccountId: payload.account.id,
      tenantId,
      slug,
      created,
    })

    return NextResponse.json({ ok: true, tenantId, slug, created })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[crm-webhook] failed', { message, raw: err })

    // Best-effort failure log — if even this insert fails, the console
    // error above is the trail.
    try {
      await db.insert(webhookDeliveries).values({
        source: 'crm',
        eventType: payload.eventType,
        payload: loggedPayload,
        status: 'failed',
        error: message,
      })
    } catch {
      // already logged
    }

    return NextResponse.json({ ok: false, error: message }, { status: 200 })
  }
}
