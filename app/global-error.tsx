'use client'

/**
 * Top-of-tree error boundary. Catches errors that escape every other
 * boundary, including layout-rendering errors. Must define its own
 * <html> and <body> because it replaces the root layout when active.
 *
 * Without this, an unhandled error at the layout level results in
 * the dreaded blank page.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', maxWidth: '40rem', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Something went very wrong</h1>
        <p style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.875rem' }}>
          The application hit an error at the root level.
        </p>
        <pre
          style={{
            background: '#fef2f2',
            color: '#991b1b',
            padding: '0.75rem',
            borderRadius: '0.375rem',
            marginTop: '1rem',
            fontSize: '0.75rem',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {error.message}
          {error.digest && `\n\ndigest: ${error.digest}`}
        </pre>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: '#111',
            color: '#fff',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer',
            fontSize: '0.875rem',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  )
}
