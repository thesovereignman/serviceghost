/** Lead-loop diagram: the leak → Ghost System → booked jobs. Preview only. */

const LEAKS = [
  'Missed & after-hours calls',
  'Dead mobile capture site',
  'Invisible Google Business Profile',
  'Estimates with no follow-up',
  'Reviews nobody asks for',
] as const

const PILLARS = [
  {
    title: 'Capture site',
    body: 'SEO/AEO-optimized website you own. Live in 72 hours, built to convert — and to be cited.',
  },
  {
    title: 'Voice agent',
    body: 'Missed calls, after-hours, and estimate follow-up route to a booking agent. The phones are covered.',
  },
  {
    title: 'GBP management',
    body: 'Categories, services, photos, and review path cleaned up and maintained. The listing stops leaking.',
  },
] as const

const mono = {
  fontFamily: 'var(--sg-font-mono)',
  fontSize: 11,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'var(--sg-muted)',
} as const

export function LeadLoop() {
  return (
    <div style={{ maxWidth: 960 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          border: '1.5px solid var(--sg-ink)',
        }}
      >
        {/* The leak */}
        <div style={{ padding: '22px', borderBottom: '1px solid var(--sg-rule)' }}>
          <div style={{ ...mono, marginBottom: 14, color: 'var(--sg-madder)' }}>The leak</div>
          {LEAKS.map((t, i) => (
            <div
              key={t}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'baseline',
                padding: '9px 0',
                borderTop: i === 0 ? undefined : '1px solid var(--sg-rule)',
                fontSize: 14,
              }}
            >
              <span style={{ ...mono, fontSize: 10 }}>0{i + 1}</span>
              <span>{t}</span>
            </div>
          ))}
        </div>

        {/* The system */}
        <div
          style={{
            padding: '22px',
            borderLeft: '1.5px solid var(--sg-ink)',
            borderRight: '1.5px solid var(--sg-ink)',
            borderBottom: '1px solid var(--sg-rule)',
            background: 'var(--sg-raised)',
          }}
        >
          <div style={{ ...mono, marginBottom: 14 }}>Ghost System</div>
          {PILLARS.map((p, i) => (
            <div
              key={p.title}
              style={{
                padding: '12px 0',
                borderTop: i === 0 ? undefined : '1px solid var(--sg-rule)',
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{p.title}</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--sg-muted)' }}>{p.body}</div>
            </div>
          ))}
        </div>

        {/* The outcome */}
        <div
          style={{
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            borderBottom: '1px solid var(--sg-rule)',
          }}
        >
          <div style={{ ...mono, marginBottom: 14 }}>The outcome</div>
          <div
            style={{
              fontFamily: 'var(--sg-font-mono)',
              fontVariantNumeric: 'tabular-nums',
              fontSize: 34,
              lineHeight: 1.1,
              marginBottom: 10,
            }}
          >
            Booked
            <br />
            jobs.
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--sg-muted)' }}>
            Every call answered. Every click captured. Every review working. The leak, fixed —
            then kept fixed.
          </p>
        </div>
      </div>
      <div style={{ ...mono, marginTop: 14 }}>
        One leak · one fix · one system — installed in 72 business hours, then managed monthly.
      </div>
    </div>
  )
}
