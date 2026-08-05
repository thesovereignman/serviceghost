'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ProspectsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[prospects/error]', { message: error.message, digest: error.digest })
  }, [error])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Prospects</h1>

      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 space-y-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-medium text-destructive text-sm">Couldn&apos;t load prospects</p>
            <p className="text-xs text-muted-foreground">
              The data is safe in Postgres — only the page render failed. Retry below.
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
            href="/dashboard"
            className="inline-flex items-center rounded-md border h-8 px-3 text-xs font-medium hover:bg-accent transition-colors"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
