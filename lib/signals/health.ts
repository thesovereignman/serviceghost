import { db } from '@/db'
import {
  tenants,
  accountSignals,
  landingPages,
  type Tenant,
  type NewAccountSignal,
} from '@/db/schema'
import { and, eq, ne } from 'drizzle-orm'

/**
 * Rule-based account health signals (blueprint Phase 1: 3 explainable
 * signals from the data we actually have today). Each rule returns a
 * signal draft or null; the runner dedupes against open signals of the
 * same type so a daily cron never stacks duplicates.
 *
 * Signal copy follows the blueprint's bar: say what changed, why it
 * matters, and what to do — never "account unhealthy".
 */

const DAY_MS = 24 * 60 * 60 * 1000

function daysSince(date: Date | null): number | null {
  if (!date) return null
  return Math.floor((Date.now() - date.getTime()) / DAY_MS)
}

type SignalDraft = Omit<NewAccountSignal, 'tenantId'>

function syncStale(tenant: Tenant): SignalDraft | null {
  const days = daysSince(tenant.lastSyncedAt ?? tenant.createdAt)
  if (days === null || days < 14) return null
  return {
    signalType: 'sync_stale',
    signalCategory: 'account_health',
    severity: days >= 30 ? 'critical' : 'warning',
    headline: `No CRM sync for ${tenant.name} in ${days} days`,
    explanation:
      `The last CRM update for this account landed ${days} days ago. ` +
      `Either nothing has changed commercially in two weeks (unlikely for an active account) ` +
      `or the webhook integration has silently stopped delivering.`,
    recommendedAction:
      'Check webhook_deliveries for recent rows; if empty, re-test the CRM webhook configuration.',
  }
}

function leadStageStalled(tenant: Tenant): SignalDraft | null {
  if (tenant.status !== 'lead') return null
  const days = daysSince(tenant.createdAt)
  if (days === null || days < 30) return null
  return {
    signalType: 'lead_stage_stalled',
    signalCategory: 'risk',
    severity: 'warning',
    headline: `${tenant.name} has sat in the lead stage for ${days} days`,
    explanation:
      `This account was provisioned ${days} days ago and has never progressed past 'lead'. ` +
      `Stalled stage progression is the strongest early churn-before-close indicator.`,
    recommendedAction:
      'Decide this week: push a personalized follow-up using their landing page, or archive the tenant.',
  }
}

async function landingPageNeverPublished(tenant: Tenant): Promise<SignalDraft | null> {
  const days = daysSince(tenant.createdAt)
  if (days === null || days < 7) return null
  const published = await db
    .select({ id: landingPages.id })
    .from(landingPages)
    .where(
      and(eq(landingPages.tenantId, tenant.id), eq(landingPages.status, 'published'))
    )
    .limit(1)
  if (published.length > 0) return null
  return {
    signalType: 'landing_page_unpublished',
    signalCategory: 'account_health',
    severity: 'warning',
    headline: `${tenant.name} still has no published landing page after ${days} days`,
    explanation:
      `The tenant exists but their subdomain renders the fallback shell. ` +
      `Every day without a real page is a day their link can't be used in outreach.`,
    recommendedAction: 'Publish the starter landing page or customize and publish a new version.',
  }
}

async function hasOpenSignal(tenantId: string, signalType: string): Promise<boolean> {
  const rows = await db
    .select({ id: accountSignals.id })
    .from(accountSignals)
    .where(
      and(
        eq(accountSignals.tenantId, tenantId),
        eq(accountSignals.signalType, signalType),
        eq(accountSignals.status, 'open')
      )
    )
    .limit(1)
  return rows.length > 0
}

/**
 * Run all rules across non-archived tenants. Returns count of signals
 * written. Idempotent per day: an open signal of the same type blocks
 * a duplicate insert.
 */
export async function generateHealthSignals(): Promise<number> {
  // The Service Ghost operator workspace (SG_OPERATOR_TENANT_ID, runbook
  // section 8) is an access-control tenant, not a customer: it has no landing
  // page or CRM sync, so the rules would flag it forever. It must stay
  // 'active' because lib/platform/access.ts rejects archived workspaces.
  const operatorTenantId = process.env.SG_OPERATOR_TENANT_ID
  const activeTenants = (await db
    .select()
    .from(tenants)
    .where(ne(tenants.status, 'archived'))).filter((tenant) => tenant.id !== operatorTenantId)

  let written = 0
  for (const tenant of activeTenants) {
    const drafts = [
      syncStale(tenant),
      leadStageStalled(tenant),
      await landingPageNeverPublished(tenant),
    ].filter((d): d is SignalDraft => d !== null)

    for (const draft of drafts) {
      if (await hasOpenSignal(tenant.id, draft.signalType)) continue
      await db.insert(accountSignals).values({ ...draft, tenantId: tenant.id })
      written++
    }
  }
  return written
}
