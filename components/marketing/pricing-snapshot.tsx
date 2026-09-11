import { COPY, MONEY, OFFER } from '@/lib/commerce/offer'
import { CtaPair } from './cta'

/** Visible Job Capture economics — used on money pages so deposit cannot hide. */
export function PricingSnapshot({
  showCtas = true,
  location = 'pricing-snapshot',
}: {
  showCtas?: boolean
  location?: string
}) {
  const rows = [
    ['Job Capture Launch', MONEY.jobCapture],
    ['To start', MONEY.deposit],
    ['Balance when live', MONEY.balance],
    ['Month 1 Ghost Agent', 'Included'],
    ['Ghost Agent after month 1', `${MONEY.ghostMonthly}/month`],
  ] as const

  return (
    <div className="sg-panel" style={{ padding: 0, overflow: 'hidden' }}>
      <div
        style={{
          padding: '16px 22px',
          borderBottom: '1px solid var(--sg-rule)',
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 12,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--sg-muted)',
        }}
      >
        {OFFER.jobCapture.name} · {COPY.launchWindow}
      </div>
      {rows.map(([label, value], i) => (
        <div
          key={label}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 16,
            padding: '14px 22px',
            borderBottom: i < rows.length - 1 ? '1px solid var(--sg-rule)' : undefined,
            fontSize: 15,
          }}
        >
          <span>{label}</span>
          <strong style={{ fontWeight: 600 }}>{value}</strong>
        </div>
      ))}
      <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--sg-muted)', margin: 0, padding: '16px 22px' }}>
        {COPY.depositLine} Standalone Ghost Agent is a separate offer: {COPY.standaloneGhost}.
      </p>
      {showCtas ? (
        <div style={{ padding: '0 22px 22px' }}>
          <CtaPair location={location} />
        </div>
      ) : null}
    </div>
  )
}
