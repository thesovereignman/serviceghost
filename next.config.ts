import type { NextConfig } from 'next'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const projectRoot = dirname(fileURLToPath(import.meta.url))

// Pages and APIs that carry private capability tokens or operator data:
// never cached, indexed, or leaked through the Referer header.
const PRIVATE_HEADER_SOURCES = [
  '/assessment/result/:path*',
  '/assessment/confirm/:path*',
  '/assessment/unsubscribe/:path*',
  '/api/assessment/:path*',
  // The brand-wide "stop all" link (lib/email/opt-out.ts) and its API.
  '/email/unsubscribe/:path*',
  '/api/email/:path*',
  // Path A's private scorecard links (and the demo beside them).
  '/scorecard/:path*',
  '/portal',
  '/portal/:path*',
]

const nextConfig: NextConfig = {
  async headers() {
    return PRIVATE_HEADER_SOURCES.map((source) => ({
      source,
      headers: [
        { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    }))
  },
  turbopack: {
    root: projectRoot,
  },
}

export default nextConfig
