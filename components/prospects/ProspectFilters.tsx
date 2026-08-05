'use client'

import { useRouter, useSearchParams } from 'next/navigation'

interface JobOption {
  id: string
  niche: string
  city: string
}

export function ProspectFilters({
  currentStatus,
  currentTier,
  currentJobId,
  jobs,
}: {
  currentStatus: string | undefined
  currentTier: string | undefined
  currentJobId: string | undefined
  jobs: JobOption[]
}) {
  const router = useRouter()
  const params = useSearchParams()

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    router.push(`/prospects${next.toString() ? `?${next}` : ''}`)
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <FilterSelect
        label="Status"
        value={currentStatus}
        onChange={(v) => setParam('status', v)}
        options={[
          { value: '', label: 'All statuses' },
          { value: 'sourced', label: 'Sourced' },
          { value: 'qualified', label: 'Qualified' },
          { value: 'generated', label: 'Generated' },
          { value: 'reviewed', label: 'Reviewed' },
          { value: 'sent', label: 'Sent' },
          { value: 'replied', label: 'Replied' },
          { value: 'closed', label: 'Closed' },
          { value: 'dead', label: 'Dead' },
        ]}
      />

      <FilterSelect
        label="Tier"
        value={currentTier}
        onChange={(v) => setParam('tier', v)}
        options={[
          { value: '', label: 'All tiers' },
          { value: 'gold', label: 'Gold' },
          { value: 'silver', label: 'Silver' },
          { value: 'skip', label: 'Skip' },
        ]}
      />

      <FilterSelect
        label="Job"
        value={currentJobId}
        onChange={(v) => setParam('jobId', v)}
        options={[
          { value: '', label: 'All jobs' },
          ...jobs.map((j) => ({
            value: j.id,
            label: `${j.niche} / ${j.city}`,
          })),
        ]}
      />

      {(currentStatus || currentTier || currentJobId) && (
        <button
          type="button"
          onClick={() => router.push('/prospects')}
          className="text-xs text-muted-foreground hover:text-foreground underline"
        >
          Clear all
        </button>
      )}
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string | undefined
  onChange: (value: string | null) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="h-8 rounded-md border bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
