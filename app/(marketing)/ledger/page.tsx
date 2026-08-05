import type { Metadata } from 'next'
import Link from 'next/link'
import { NavSite } from '@/components/marketing/nav'
import { FooterSite } from '@/components/marketing/footer'

export const metadata: Metadata = {
  title: 'The Ledger',
  description:
    'Cleared proof from Service Ghost installs — what changed, what didn’t, and what the numbers actually say.',
  openGraph: {
    title: 'The Ledger — Service Ghost',
    description: 'Cleared proof. Honest numbers. No invented case studies.',
  },
}

type LedgerEntry = {
  id: string
  trade: string
  market: string
  status: 'cleared' | 'ours' | 'pending'
  headline: string
  body: string
  metric?: string
  metricLabel?: string
  href?: string
  cta?: string
}

/**
 * Only cleared / honest entries. Do not add Brightpath Dental or other
 * unverified samples from design comps.
 */
const ENTRIES: LedgerEntry[] = [
  {
    id: 'grow-moringa',
    trade: 'Agriculture / DTC',
    market: 'US',
    status: 'cleared',
    headline: 'Grow Moringa — outbound that actually booked calls',
    body: 'Full case study: list strategy, offer framing, and what held after the first wave. Cleared for public use.',
    metric: 'Cleared',
    metricLabel: 'Proof status',
    href: '/work/grow-moringa',
    cta: 'Read the case study',
  },
  {
    id: 'service-ghost',
    trade: 'Home services',
    market: 'Tampa & SF',
    status: 'ours',
    headline: 'Service Ghost — building in public on our own stack',
    body: 'We run Job Capture on ourselves first. Assessment → deposit → install capacity. This page will fill with client ledgers as installs clear for publication.',
    metric: 'Live',
    metricLabel: 'Operator status',
    href: '/assessment',
    cta: 'Start with Assessment',
  },
]

function StatusPill({ status }: { status: LedgerEntry['status'] }) {
  const label = status === 'cleared' ? 'Cleared' : status === 'ours' ? 'Us' : 'Pending'
  return (
    <span
      style={{
        fontFamily: 'var(--sg-font-mono)',
        fontSize: 10,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: status === 'cleared' ? 'var(--sg-madder)' : 'var(--sg-muted)',
        border: `1.5px solid ${status === 'cleared' ? 'var(--sg-madder)' : 'var(--sg-rule)'}`,
        padding: '4px 8px',
      }}
    >
      {label}
    </span>
  )
}

export default function LedgerPage() {
  return (
    <div className="sg-rail sg-rail-wide">
      <NavSite active="work" />

      <section
        className="sg-pad"
        style={{
          paddingTop: 68,
          paddingBottom: 40,
          borderBottom: '1.5px solid var(--sg-ink)',
        }}
      >
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          The Ledger · cleared proof only
        </div>
        <h1
          style={{
            fontSize: 'clamp(38px, 5.2vw, 58px)',
            lineHeight: 1.03,
            letterSpacing: '-0.02em',
            margin: '0 0 20px',
            maxWidth: '14ch',
          }}
        >
          Cleared proof only.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '46ch', margin: 0 }}>
          No invented trades. No borrowed logos. Entries appear here when the client clears them —
          or when we publish our own operator numbers.
        </p>
      </section>

      <section className="sg-pad" style={{ paddingTop: 0, paddingBottom: 80 }}>
        {ENTRIES.map((entry) => (
          <article
            key={entry.id}
            style={{
              borderBottom: '1.5px solid var(--sg-ink)',
              padding: '32px 0',
              display: 'grid',
              gap: 20,
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              alignItems: 'start',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <StatusPill status={entry.status} />
                <span
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 11,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--sg-muted)',
                  }}
                >
                  {entry.trade} · {entry.market}
                </span>
              </div>
              <h2
                style={{
                  fontFamily: 'var(--sg-font-serif)',
                  fontSize: 'clamp(22px, 3vw, 28px)',
                  lineHeight: 1.15,
                  fontWeight: 400,
                  margin: 0,
                  maxWidth: '28ch',
                }}
              >
                {entry.headline}
              </h2>
              <p
                style={{
                  marginTop: 12,
                  maxWidth: '52ch',
                  color: 'var(--sg-muted)',
                  lineHeight: 1.55,
                  fontSize: 15,
                }}
              >
                {entry.body}
              </p>
              {entry.href ? (
                <Link
                  href={entry.href}
                  className="sg-btn sg-btn-ghost"
                  style={{ marginTop: 20, display: 'inline-flex' }}
                >
                  {entry.cta}
                </Link>
              ) : null}
            </div>
            {entry.metric ? (
              <div style={{ textAlign: 'right', minWidth: 100 }}>
                <p
                  style={{
                    fontFamily: 'var(--sg-font-serif)',
                    fontSize: '1.5rem',
                    margin: 0,
                    color: 'var(--sg-ink)',
                  }}
                >
                  {entry.metric}
                </p>
                <p
                  style={{
                    fontFamily: 'var(--sg-font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--sg-muted)',
                    marginTop: 4,
                  }}
                >
                  {entry.metricLabel}
                </p>
              </div>
            ) : null}
          </article>
        ))}

        <p style={{ marginTop: 28, fontSize: 14, color: 'var(--sg-muted)' }}>
          More client ledgers publish here after install + clearance. Want yours on this page?{' '}
          <Link href="/assessment" style={{ color: 'var(--sg-madder)' }}>
            Book Assessment
          </Link>
          .
        </p>
      </section>

      <FooterSite />
    </div>
  )
}
