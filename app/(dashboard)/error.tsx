'use client'

import { useEffect } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

/**
 * Dashboard-wide error boundary. Catches any error thrown by routes
 * under (dashboard) — the header + nav still render because this
 * boundary lives inside the layout.
 *
 * Logs to console for Vercel log aggregation. Displays the error
 * message + a manual retry button. Does NOT auto-reset because the
 * cause might be persistent (auth expired, DB unreachable) and we
 * don't want to thrash.
 */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[dashboard/error]', { message: error.message, digest: error.digest })
  }, [error])

  return (
    <div className="max-w-xl space-y-4 rounded-lg border border-destructive/20 bg-destructive/5 p-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="font-medium text-destructive">Something went wrong on this page</h2>
          <p className="text-sm text-muted-foreground">
            The error has been logged. Click retry or refresh the page.
          </p>
        </div>
      </div>

      <pre className="text-xs bg-background border rounded p-3 overflow-auto whitespace-pre-wrap break-words">
        {error.message}
        {error.digest && `\n\ndigest: ${error.digest}`}
      </pre>

      <button
        type="button"
        onClick={reset}
        className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground h-9 px-3 text-sm font-medium hover:bg-primary/90 transition-colors"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Try again
      </button>
    </div>
  )
}
