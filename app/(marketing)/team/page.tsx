import Link from 'next/link'
import type { Metadata } from 'next'
import { HandoutShell } from '@/components/team/handout-shell'
import { HANDOUTS } from '@/lib/team/handouts'

export const metadata: Metadata = {
  title: 'Team handouts',
  description: 'Internal Service Ghost role handouts — noindex.',
  robots: { index: false, follow: false },
}

export default function TeamIndexPage() {
  return (
    <HandoutShell>
      <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 14 }}>
        Internal · shareable links
      </div>
      <h1
        style={{
          fontSize: 'clamp(32px, 5vw, 44px)',
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          margin: '0 0 14px',
        }}
      >
        Team handouts
      </h1>
      <p style={{ fontSize: 17, color: 'var(--sg-muted)', margin: '0 0 28px', maxWidth: 560 }}>
        Send each person their link. These pages are noindex and blocked in robots.txt. Not a full
        internal portal — just readable playbooks.
      </p>

      <div
        style={{
          border: '1.5px solid var(--sg-ink)',
          padding: '14px 16px',
          marginBottom: 28,
          fontSize: 15,
          lineHeight: 1.45,
        }}
      >
        <strong>Wall one-liner:</strong> Money trades get phones covered and a live job-capture site
        in 72 hours — so missed calls become booked jobs while the owner stays on the tools.
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {HANDOUTS.map((h) => (
          <li
            key={h.slug}
            style={{
              borderTop: '1.5px solid var(--sg-ink)',
              padding: '18px 0',
              display: 'grid',
              gap: 6,
            }}
          >
            <Link
              href={`/team/${h.slug}`}
              style={{
                color: 'var(--sg-ink)',
                fontSize: 20,
                letterSpacing: '-0.02em',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              {h.title}
            </Link>
            <span style={{ fontSize: 14, color: 'var(--sg-muted)' }}>
              {h.audience} · serviceghost.ai/team/{h.slug}
            </span>
          </li>
        ))}
      </ul>

      <p style={{ marginTop: 36, fontSize: 14, color: 'var(--sg-muted)', lineHeight: 1.5 }}>
        Portal status: Operator Desk (<code>/ops</code>) and Client Desk (<code>/client</code>) are
        scaffolds only. Ghost Agent operator portal is planned, not built — first installs stay
        manual in Vapi.
      </p>
    </HandoutShell>
  )
}
