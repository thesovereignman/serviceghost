'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { StatusBadge } from '@/components/ui/status-badge'
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, Loader2, Sparkles } from 'lucide-react'
import type { Prospect } from '@/db/schema'
import { generateBulkAction } from '@/app/(dashboard)/dashboard/prospects/actions'
import { scoreProspectPresence } from '@/lib/presence/prospect'

type SortKey = 'name' | 'qualificationScore' | 'rating' | 'reviewCount' | 'status'
type SortDir = 'asc' | 'desc'

export function ProspectsTable({ initialRows }: { initialRows: Prospect[] }) {
  const router = useRouter()
  const [rows] = useState<Prospect[]>(initialRows)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [sortKey, setSortKey] = useState<SortKey>('qualificationScore')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [isPending, startTransition] = useTransition()
  const [batchResult, setBatchResult] = useState<{
    successes: number
    failures: number
  } | null>(null)

  function handleGenerate() {
    if (selected.size === 0) return
    setBatchResult(null)
    const ids = Array.from(selected)
    startTransition(async () => {
      const res = await generateBulkAction({ prospectIds: ids })
      if (!res.ok) {
        setBatchResult({ successes: 0, failures: ids.length })
        return
      }
      setBatchResult({ successes: res.successes, failures: res.failures })
      setSelected(new Set())
      router.refresh()
    })
  }

  const sorted = useMemo(() => {
    const out = [...rows]
    out.sort((a, b) => {
      const av = a[sortKey] as number | string | null
      const bv = b[sortKey] as number | string | null
      if (av == null && bv == null) return 0
      if (av == null) return 1
      if (bv == null) return -1
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
    return out
  }, [rows, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  function toggleAll() {
    if (selected.size === rows.length) setSelected(new Set())
    else setSelected(new Set(rows.map((r) => r.id)))
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        No prospects match the current filters.{' '}
        <Link href="/dashboard/sourcing" className="text-foreground underline">
          Start a scrape
        </Link>
        .
      </div>
    )
  }

  const allSelected = selected.size === rows.length && rows.length > 0

  return (
    <div className="space-y-3">
      {/* Bulk action bar */}
      <div className="flex items-center justify-between gap-3 min-h-9">
        <div className="flex items-center gap-3 text-xs">
          <p className="text-muted-foreground">
            {selected.size > 0 ? `${selected.size} selected` : `${rows.length} total`}
          </p>
          {batchResult && (
            <p
              className={`${
                batchResult.failures > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {batchResult.successes} generated
              {batchResult.failures > 0 ? ` · ${batchResult.failures} failed` : ''}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={selected.size === 0 || isPending}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground h-9 px-3 hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-3 w-3" />
          )}
          {isPending ? `Generating ${selected.size}…` : `Generate copy (${selected.size})`}
        </button>
      </div>

      <div className="rounded-md border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left w-8">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all"
                />
              </th>
              <SortHeader
                label="Name"
                active={sortKey === 'name'}
                dir={sortDir}
                onClick={() => toggleSort('name')}
              />
              <SortHeader
                label="Opportunity"
                align="right"
                active={sortKey === 'qualificationScore'}
                dir={sortDir}
                onClick={() => toggleSort('qualificationScore')}
              />
              <th className="px-3 py-2 text-left font-medium">Package</th>
              <th className="px-3 py-2 text-left font-medium">Tier</th>
              <SortHeader
                label="Rating"
                align="right"
                active={sortKey === 'rating'}
                dir={sortDir}
                onClick={() => toggleSort('rating')}
              />
              <SortHeader
                label="Reviews"
                align="right"
                active={sortKey === 'reviewCount'}
                dir={sortDir}
                onClick={() => toggleSort('reviewCount')}
              />
              <th className="px-3 py-2 text-right font-medium">PSI</th>
              <SortHeader
                label="Status"
                active={sortKey === 'status'}
                dir={sortDir}
                onClick={() => toggleSort('status')}
              />
              <th className="px-3 py-2 text-left font-medium">Site</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => {
              const isSelected = selected.has(p.id)
              const presence = scoreProspectPresence(p)
              return (
                <tr
                  key={p.id}
                  className={`border-t cursor-pointer hover:bg-muted/30 ${
                    isSelected ? 'bg-muted/40' : ''
                  }`}
                  onClick={(e) => {
                    // Don't navigate if user clicked the checkbox or a link
                    const target = e.target as HTMLElement
                    if (target.closest('a, input, button')) return
                    router.push(`/dashboard/prospects/${p.id}`)
                  }}
                >
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleOne(p.id)}
                      aria-label={`Select ${p.name}`}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Link
                      href={`/dashboard/prospects/${p.id}`}
                      className="font-medium hover:underline"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {p.city}
                      {p.address ? ` · ${p.address}` : ''}
                    </p>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-medium">
                    {p.qualificationScore ?? '—'}
                  </td>
                  <td className="px-3 py-2">
                    <div className="max-w-[180px]">
                      <p className="text-xs font-medium">{presence.packageLabel}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {presence.primaryRevenueLeak}
                      </p>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    {p.qualificationTier ? <StatusBadge status={p.qualificationTier} /> : '—'}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {p.rating ?? '—'}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {p.reviewCount ?? '—'}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                    {p.pagespeedMobile != null ? `${p.pagespeedMobile}m` : '—'}
                    {p.pagespeedDesktop != null ? ` / ${p.pagespeedDesktop}d` : ''}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-3 py-2">
                    {p.websiteUrl ? (
                      <a
                        href={p.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Visit <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">No site</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SortHeader({
  label,
  active,
  dir,
  onClick,
  align = 'left',
}: {
  label: string
  active: boolean
  dir: SortDir
  onClick: () => void
  align?: 'left' | 'right'
}) {
  const Icon = active ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
  return (
    <th className={`px-3 py-2 font-medium text-${align}`}>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 hover:text-foreground ${
          active ? 'text-foreground' : ''
        }`}
      >
        {label}
        <Icon className="h-3 w-3" />
      </button>
    </th>
  )
}
