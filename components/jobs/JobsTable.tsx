'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { StatusBadge } from '@/components/ui/status-badge'
import { Loader2, ExternalLink, AlertCircle } from 'lucide-react'
import type { ScraperJob } from '@/db/schema'

const POLL_MS = 4000
const MAX_BACKOFF_MS = 30_000
const TERMINAL_STATUSES = new Set(['succeeded', 'failed'])

function isInFlight(job: ScraperJob) {
  return !TERMINAL_STATUSES.has(job.status)
}

function formatDuration(start: Date, end: Date | null) {
  const ms = (end ?? new Date()).getTime() - new Date(start).getTime()
  if (ms < 1000) return '<1s'
  const s = Math.floor(ms / 1000)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return `${m}m ${s % 60}s`
}

function formatRelativeTime(date: Date) {
  const ms = Date.now() - new Date(date).getTime()
  const s = Math.floor(ms / 1000)
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export function JobsTable({ initialJobs }: { initialJobs: ScraperJob[] }) {
  const router = useRouter()
  const [jobs, setJobs] = useState<ScraperJob[]>(initialJobs)
  // Only 'live' vs 'degraded' is real state. "idle" is derived from `jobs`
  // (no in-flight rows == nothing to watch). Keeping these collapsed
  // avoids a setState-in-effect lint trip on mount.
  const [pollHealth, setPollHealth] = useState<'live' | 'degraded'>('live')
  const consecutiveFailuresRef = useRef(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const anyInFlight = jobs.some(isInFlight)
    if (!anyInFlight) return

    let cancelled = false

    async function tick() {
      if (cancelled) return
      // Pause while the tab is hidden — saves work and tokens.
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        schedule(POLL_MS)
        return
      }

      try {
        const res = await fetch('/api/jobs', {
          cache: 'no-store',
          redirect: 'manual',
        })

        // Session expired mid-poll — the proxy redirected us to /login.
        // Hard-redirect (don't bounce the user via a polling cycle).
        if (res.status === 0 || res.type === 'opaqueredirect') {
          router.replace('/login')
          return
        }

        if (!res.ok) {
          throw new Error(`/api/jobs returned HTTP ${res.status}`)
        }

        const data = (await res.json()) as { jobs: ScraperJob[] }
        if (cancelled) return

        consecutiveFailuresRef.current = 0
        setPollHealth('live')
        setJobs(data.jobs)
        schedule(POLL_MS)
      } catch (err) {
        consecutiveFailuresRef.current++
        setPollHealth('degraded')
        // Exponential backoff: 4s, 8s, 16s, 30s (cap).
        // Surfacing a small "reconnecting…" pill is enough — the existing
        // job rows stay on screen so the page never disappears.
        const backoff = Math.min(POLL_MS * 2 ** (consecutiveFailuresRef.current - 1), MAX_BACKOFF_MS)
        console.warn('[JobsTable] poll failed, retrying', {
          attempt: consecutiveFailuresRef.current,
          backoffMs: backoff,
          error: err instanceof Error ? err.message : err,
        })
        schedule(backoff)
      }
    }

    function schedule(ms: number) {
      if (cancelled) return
      timeoutRef.current = setTimeout(tick, ms)
    }

    schedule(POLL_MS)

    return () => {
      cancelled = true
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [jobs, router])

  if (jobs.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        No scraper jobs yet.{' '}
        <Link href="/dashboard/sourcing" className="text-foreground underline">
          Start one
        </Link>
        .
      </div>
    )
  }

  const hasInFlight = jobs.some(isInFlight)

  return (
    <div className="space-y-3">
      {hasInFlight && pollHealth === 'live' && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
          Watching for updates every 4s…
        </div>
      )}
      {hasInFlight && pollHealth === 'degraded' && (
        <div className="flex items-center gap-2 text-xs text-amber-700">
          <AlertCircle className="h-3 w-3" />
          Reconnecting to update stream… showing last-known state.
        </div>
      )}

      <div className="rounded-md border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Created</th>
              <th className="px-3 py-2 text-left font-medium">Niche</th>
              <th className="px-3 py-2 text-left font-medium">City</th>
              <th className="px-3 py-2 text-left font-medium">Status</th>
              <th className="px-3 py-2 text-right font-medium">Results</th>
              <th className="px-3 py-2 text-right font-medium">Duration</th>
              <th className="px-3 py-2 text-right font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-t">
                <td className="px-3 py-2 text-muted-foreground">
                  {formatRelativeTime(job.createdAt)}
                </td>
                <td className="px-3 py-2 font-medium">{job.niche}</td>
                <td className="px-3 py-2">{job.city}</td>
                <td className="px-3 py-2">
                  <StatusBadge status={job.status} />
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {job.resultsCount ?? '—'}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                  {formatDuration(job.createdAt, job.completedAt)}
                </td>
                <td className="px-3 py-2 text-right">
                  {job.status === 'succeeded' && (job.resultsCount ?? 0) > 0 ? (
                    <Link
                      href={`/dashboard/prospects?jobId=${job.id}`}
                      className="text-xs text-foreground underline"
                    >
                      View prospects
                    </Link>
                  ) : job.apifyRunId ? (
                    <a
                      href={`https://console.apify.com/actors/runs/${job.apifyRunId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                      Apify <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {jobs.some((j) => j.status === 'failed' && j.error) && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">Show errors from failed runs</summary>
          <ul className="mt-2 space-y-1 font-mono">
            {jobs
              .filter((j) => j.status === 'failed' && j.error)
              .map((j) => (
                <li key={j.id} className="text-destructive">
                  {j.niche} / {j.city}: {j.error}
                </li>
              ))}
          </ul>
        </details>
      )}
    </div>
  )
}
