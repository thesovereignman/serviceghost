'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function SourcingError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[sourcing/error]', { message: error.message, digest: error.digest })
  }, [error])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Sourcing</h1>

      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 space-y-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-destructive text-sm">Sourcing page failed to render</p>
            <p className="text-xs text-muted-foreground">
              No scrape was started. Retry or check /dashboard/jobs to see what&apos;s already in flight.
            </p>
          </div>
        </div>

        <pre className="text-xs bg-background border rounded p-2 overflow-auto whitespace-pre-wrap break-words">
          {error.message}
        </pre>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground h-8 px-3 text-xs font-medium hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
          <Link
            href="/dashboard/jobs"
            className="inline-flex items-center rounded-md border h-8 px-3 text-xs font-medium hover:bg-accent transition-colors"
          >
            See running jobs
          </Link>
        </div>
      </div>
    </div>
  )
}
