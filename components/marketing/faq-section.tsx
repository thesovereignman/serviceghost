/** Simple FAQ list for AEO-shaped money pages. */
export function FaqSection({
  heading = 'Questions people ask',
  items,
}: {
  heading?: string
  items: readonly { question: string; answer: string }[]
}) {
  return (
    <section
      className="sg-pad"
      style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}
    >
      <div className="sg-eyebrow" style={{ color: 'var(--sg-muted)', marginBottom: 20 }}>
        FAQ
      </div>
      <h2
        style={{
          fontSize: 'clamp(27px, 3.4vw, 38px)',
          lineHeight: 1.08,
          letterSpacing: '-0.015em',
          margin: '0 0 28px',
          maxWidth: '24ch',
        }}
      >
        {heading}
      </h2>
      <div style={{ maxWidth: 720 }}>
        {items.map((item) => (
          <div
            key={item.question}
            style={{
              padding: '18px 0',
              borderTop: '1px solid var(--sg-rule)',
            }}
          >
            <h3 style={{ fontSize: 18, lineHeight: 1.3, margin: '0 0 10px' }}>{item.question}</h3>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--sg-muted)', margin: 0 }}>
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
