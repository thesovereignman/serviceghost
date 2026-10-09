import type { Metadata } from 'next'

/**
 * Team handouts stay shareable (Jason sends /team/<slug> to operators).
 * They are noindex + robots Disallow + X-Robots-Tag. Not behind APP_PASSWORD
 * because that cookie also unlocks /dashboard lead PII.
 * PostHog is not initialized on /team (see lib/analytics/internal.ts).
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/** Flat paper handouts — no wool grain (easier team reading). */
export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return <div className="sg-team">{children}</div>
}
