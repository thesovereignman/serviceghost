import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

/** Flat paper handouts — no wool grain (easier team reading). */
export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return <div className="sg-team">{children}</div>
}
