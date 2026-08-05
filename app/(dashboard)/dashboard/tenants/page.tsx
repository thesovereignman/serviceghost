import { db } from '@/db'
import { tenants, accountSignals } from '@/db/schema'
import { desc, eq, sql } from 'drizzle-orm'
import { Badge } from '@/components/ui/badge'

export const dynamic = 'force-dynamic'

/**
 * Read-only tenant registry view. Full admin (edit/publish/resolve)
 * is blueprint Phase 2 — this page exists so provisioning and signal
 * generation are observable from day one.
 */
export default async function TenantsPage() {
  const rows = await db
    .select({
      tenant: tenants,
      openSignals: sql<number>`(
        select count(*)::int from ${accountSignals}
        where ${accountSignals.tenantId} = ${tenants.id}
          and ${accountSignals.status} = 'open'
      )`,
    })
    .from(tenants)
    .orderBy(desc(tenants.createdAt))
    .limit(200)

  const recentSignals = await db
    .select({
      signal: accountSignals,
      tenantName: tenants.name,
    })
    .from(accountSignals)
    .innerJoin(tenants, eq(accountSignals.tenantId, tenants.id))
    .where(eq(accountSignals.status, 'open'))
    .orderBy(desc(accountSignals.detectedAt))
    .limit(50)

  const rootHost = (() => {
    try {
      return new URL(process.env.NEXT_PUBLIC_APP_URL ?? '').host
    } catch {
      return 'localhost:3000'
    }
  })()

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Tenants</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Customer subdomains provisioned from the CRM webhook. Each slug is
          live at <span className="font-mono">slug.{rootHost}</span>.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground border rounded-lg p-6">
          No tenants yet. They appear automatically when the CRM webhook
          delivers an <span className="font-mono">account.created</span> event
          to <span className="font-mono">/api/crm-webhook</span>.
        </p>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Subdomain</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Open signals</th>
                <th className="px-4 py-2 font-medium">Last synced</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ tenant, openSignals }) => (
                <tr key={tenant.id} className="border-b last:border-0">
                  <td className="px-4 py-2 font-medium">{tenant.name}</td>
                  <td className="px-4 py-2">
                    <a
                      href={`/t/${tenant.slug}`}
                      className="font-mono text-xs underline underline-offset-2 hover:text-foreground"
                    >
                      {tenant.slug}
                    </a>
                  </td>
                  <td className="px-4 py-2">
                    <Badge variant="outline" className="capitalize">
                      {tenant.status.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-4 py-2">{openSignals > 0 ? openSignals : '—'}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {tenant.lastSyncedAt
                      ? tenant.lastSyncedAt.toISOString().slice(0, 10)
                      : 'never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {recentSignals.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Open signals</h2>
          <ul className="space-y-3">
            {recentSignals.map(({ signal, tenantName }) => (
              <li key={signal.id} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant={signal.severity === 'critical' ? 'destructive' : 'outline'}
                    className="capitalize"
                  >
                    {signal.severity}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {tenantName} · {signal.signalCategory.replace('_', ' ')} ·{' '}
                    {signal.detectedAt.toISOString().slice(0, 10)}
                  </span>
                </div>
                <p className="mt-2 font-medium">{signal.headline}</p>
                {signal.explanation && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {signal.explanation}
                  </p>
                )}
                {signal.recommendedAction && (
                  <p className="mt-2 text-sm">
                    <span className="font-medium">Next: </span>
                    {signal.recommendedAction}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
