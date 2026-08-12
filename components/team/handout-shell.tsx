import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Handout, HandoutSection } from '@/lib/team/handouts'

const toneBorder: Record<string, string> = {
  success: 'var(--sg-ink)',
  warning: 'var(--sg-madder)',
  info: 'var(--sg-ink)',
  danger: 'var(--sg-madder)',
}

function SectionBlock({ section }: { section: HandoutSection }) {
  if (section.type === 'callout') {
    return (
      <div
        style={{
          border: `1.5px solid ${toneBorder[section.tone] ?? 'var(--sg-ink)'}`,
          padding: '16px 18px',
          marginBottom: 20,
        }}
      >
        <div
          className="sg-eyebrow"
          style={{
            color: section.tone === 'warning' || section.tone === 'danger' ? 'var(--sg-madder)' : 'var(--sg-ink)',
            marginBottom: 8,
          }}
        >
          {section.title}
        </div>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: 'var(--sg-ink)' }}>{section.body}</p>
      </div>
    )
  }

  if (section.type === 'stats') {
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 12,
          marginBottom: 28,
        }}
      >
        {section.items.map((item) => (
          <div
            key={item.label}
            style={{ border: '1.5px solid var(--sg-ink)', padding: '14px 16px' }}
          >
            <div style={{ fontSize: 22, letterSpacing: '-0.02em', fontWeight: 600 }}>{item.value}</div>
            <div style={{ fontSize: 13, color: 'var(--sg-muted)', marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>
    )
  }

  if (section.type === 'table') {
    return (
      <div style={{ marginBottom: 28 }}>
        {section.title ? (
          <h2 style={{ fontSize: 22, margin: '0 0 12px', letterSpacing: '-0.02em' }}>{section.title}</h2>
        ) : null}
        <div style={{ overflowX: 'auto', border: '1.5px solid var(--sg-ink)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--sg-ink)', color: 'var(--sg-paper)' }}>
                {section.headers.map((h) => (
                  <th
                    key={h}
                    style={{ textAlign: 'left', padding: '10px 12px', fontWeight: 500 }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((row, i) => (
                <tr key={i} style={{ borderTop: '1px solid var(--sg-ink)' }}>
                  {row.map((cell, j) => (
                    <td key={j} style={{ padding: '10px 12px', verticalAlign: 'top', lineHeight: 1.4 }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  if (section.type === 'script') {
    return (
      <div style={{ marginBottom: 20, borderLeft: '3px solid var(--sg-madder)', paddingLeft: 14 }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 6 }}>
          {section.title}
        </div>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>{section.body}</p>
      </div>
    )
  }

  if (section.type === 'list') {
    return (
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 22, margin: '0 0 12px', letterSpacing: '-0.02em' }}>{section.title}</h2>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 16, lineHeight: 1.55 }}>
          {section.items.map((item) => (
            <li key={item} style={{ marginBottom: 6 }}>
              {item}
            </li>
          ))}
        </ol>
      </div>
    )
  }

  return (
    <div style={{ marginBottom: 28 }}>
      {section.title ? (
        <h2 style={{ fontSize: 22, margin: '0 0 10px', letterSpacing: '-0.02em' }}>{section.title}</h2>
      ) : null}
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: 'var(--sg-ink)' }}>{section.body}</p>
    </div>
  )
}

export function HandoutShell({
  handout,
  children,
}: {
  handout?: Handout
  children?: ReactNode
}) {
  return (
    <div className="sg-rail" style={{ maxWidth: 820 }}>
      <header
        style={{
          padding: '18px 0',
          borderBottom: '1.5px solid var(--sg-ink)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 4 }}>
            Service Ghost · Internal
          </div>
          <div style={{ fontSize: 14, color: 'var(--sg-muted)' }}>
            Team handout · noindex · share the link, not the public site
          </div>
        </div>
        <Link href="/team" style={{ color: 'var(--sg-ink)', fontSize: 14 }}>
          All handouts
        </Link>
      </header>

      <main style={{ paddingTop: 36, paddingBottom: 80 }}>
        {handout ? (
          <>
            <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 14 }}>
              {handout.role}
            </div>
            <h1
              style={{
                fontSize: 'clamp(32px, 5vw, 44px)',
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                margin: '0 0 14px',
              }}
            >
              {handout.title}
            </h1>
            <p style={{ fontSize: 17, color: 'var(--sg-muted)', margin: '0 0 28px', maxWidth: 62 * 8 }}>
              For: {handout.audience}. {handout.summary}
            </p>
            {handout.sections.map((section, i) => (
              <SectionBlock key={i} section={section} />
            ))}
          </>
        ) : (
          children
        )}
      </main>
    </div>
  )
}
