import type { CSSProperties, ReactNode } from 'react'
import type { Tone } from './data'

interface ImageBoxProps {
  ratio?: string
  label?: string
  style?: CSSProperties
  className?: string
  dark?: boolean
}

export function ImageBox({ ratio = '4/3', label, style, className, dark }: ImageBoxProps) {
  const bars = dark
    ? ['#ffd631', '#2bd482', '#ff6b4a', '#6b7bff']
    : ['var(--sg-accent)', 'var(--sg-mint)', 'var(--sg-coral)', 'var(--sg-ghost)']
  const surface = dark ? '#202020' : '#fffdf5'
  const line = dark ? '#3a3a3a' : 'var(--sg-line)'
  const muted = dark ? '#888274' : 'var(--sg-muted)'
  const title = label || 'growth dashboard'

  return (
    <div
      className={className}
      style={{
        aspectRatio: ratio,
        background: dark ? '#191919' : 'linear-gradient(135deg, #fffdf5 0%, #ece8dc 100%)',
        border: `1px solid ${line}`,
        borderRadius: 4,
        position: 'relative',
        overflow: 'hidden',
        color: muted,
        fontFamily: 'var(--sg-font-mono)',
        padding: 14,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: dark
            ? 'radial-gradient(circle at 18% 20%, rgba(255,214,49,.16), transparent 28%), radial-gradient(circle at 84% 72%, rgba(107,123,255,.14), transparent 26%)'
            : 'radial-gradient(circle at 18% 16%, rgba(255,214,49,.26), transparent 28%), radial-gradient(circle at 82% 80%, rgba(43,212,130,.18), transparent 24%)',
        }}
      />
      <div
        style={{
          position: 'relative',
          height: '100%',
          display: 'grid',
          gridTemplateRows: 'auto 1fr auto',
          gap: 12,
          background: surface,
          border: `1px solid ${line}`,
          borderRadius: 6,
          padding: 12,
          boxShadow: dark ? '0 18px 36px rgba(0,0,0,.35)' : '0 18px 36px rgba(22,22,22,.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, color: muted, textTransform: 'uppercase', letterSpacing: '.08em' }}>Service Ghost</div>
            <div style={{ fontSize: 13, color: dark ? '#fff' : 'var(--sg-ink)', fontFamily: 'var(--sg-font-sans)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {title}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
            {bars.slice(0, 3).map((bar) => (
              <span key={bar} style={{ width: 8, height: 8, borderRadius: 99, background: bar }} />
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr .9fr', gap: 10, minHeight: 0 }}>
          <div style={{ display: 'grid', gap: 7, alignContent: 'center' }}>
            {[74, 48, 92, 61].map((width, index) => (
              <div key={width} style={{ display: 'grid', gridTemplateColumns: '44px 1fr', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 9, color: muted }}>{['Ads', 'SEO', 'Email', 'CRM'][index]}</span>
                <span style={{ height: 8, background: dark ? '#2b2b2b' : '#ece6d6', borderRadius: 99, overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${width}%`, height: '100%', background: bars[index], borderRadius: 99 }} />
                </span>
              </div>
            ))}
          </div>
          <div
            style={{
              border: `1px solid ${line}`,
              borderRadius: 4,
              padding: 10,
              display: 'grid',
              alignContent: 'center',
              justifyItems: 'center',
              background: dark ? '#181818' : '#f7f1df',
            }}
          >
            <div style={{ fontSize: 28, fontFamily: 'var(--sg-font-sans)', fontWeight: 700, color: dark ? 'var(--sg-accent)' : 'var(--sg-ink)', lineHeight: 1 }}>72h</div>
            <div style={{ fontSize: 9, color: muted, textTransform: 'uppercase', letterSpacing: '.08em' }}>Site target</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {['Booked', 'Live tests', 'Saved hrs'].map((metric, index) => (
            <div key={metric} style={{ border: `1px solid ${line}`, borderRadius: 4, padding: '7px 8px', background: dark ? '#181818' : '#fbf8ee' }}>
              <div style={{ fontSize: 12, color: dark ? '#fff' : 'var(--sg-ink)', fontFamily: 'var(--sg-font-sans)', fontWeight: 700 }}>
                {['+62%', '18', '11'][index]}
              </div>
              <div style={{ fontSize: 8, color: muted, textTransform: 'uppercase', letterSpacing: '.06em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {metric}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const CHIP_TONES: Record<Tone, CSSProperties> = {
  yellow: { background: '#fff1a8', borderColor: '#e8c93b', color: '#5a4400' },
  mint: { background: '#d6f5e3', borderColor: '#9bd9b6', color: '#0c5c34' },
  coral: { background: '#ffe2d8', borderColor: '#ffb8a0', color: '#8a2c10' },
  ghost: { background: '#e2e5ff', borderColor: '#b4b9f5', color: '#2d36a8' },
  '': { background: 'var(--sg-bg-2)', borderColor: 'var(--sg-line)', color: 'var(--sg-ink-2)' },
}

interface ChipProps {
  tone?: Tone
  children: ReactNode
  style?: CSSProperties
}

export function Chip({ tone = '', children, style }: ChipProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 11,
        fontFamily: 'var(--sg-font-mono)',
        padding: '3px 8px',
        borderRadius: 100,
        border: '1px solid',
        ...CHIP_TONES[tone],
        ...style,
      }}
    >
      {children}
    </span>
  )
}

export function Eyebrow({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <div
      style={{
        fontFamily: 'var(--sg-font-mono)',
        fontSize: 11,
        letterSpacing: '.12em',
        textTransform: 'uppercase',
        color: light ? 'var(--sg-accent)' : 'var(--sg-muted)',
        marginBottom: 14,
      }}
    >
      {children}
    </div>
  )
}

interface SgButtonProps {
  variant?: 'accent' | 'primary' | 'default' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  arrow?: boolean
  children: ReactNode
  style?: CSSProperties
  type?: 'button' | 'submit'
}

export function SgButton({ variant = 'default', size = 'md', arrow, children, style, type = 'button' }: SgButtonProps) {
  const base: CSSProperties = {
    fontFamily: 'var(--sg-font-sans)',
    fontWeight: 500,
    borderRadius: 4,
    border: '1px solid',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    textDecoration: 'none',
  }

  const sizes: Record<string, CSSProperties> = {
    sm: { padding: '6px 10px', fontSize: 12 },
    md: { padding: '8px 14px', fontSize: 13 },
    lg: { padding: '12px 22px', fontSize: 14 },
  }

  const variants: Record<string, CSSProperties> = {
    accent: { background: 'var(--sg-accent)', borderColor: 'var(--sg-ink)', color: 'var(--sg-ink)' },
    primary: { background: 'var(--sg-ink)', borderColor: 'var(--sg-ink)', color: '#f5f1e8' },
    default: { background: 'transparent', borderColor: 'var(--sg-ink)', color: 'var(--sg-ink)' },
    ghost: { background: 'transparent', borderColor: 'transparent', color: 'var(--sg-ink)' },
  }

  return (
    <button type={type} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}{arrow ? ' ->' : null}
    </button>
  )
}

const CUSTOMER_LOGOS = ['Pinecrest', 'Maple & Bone', 'Crestwood', 'Studio Mira', 'Bayside', 'Foundry', 'Northline']

export function LogoWall({ count = 7, label = 'Built for local service businesses' }: { count?: number; label?: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 12,
          color: 'var(--sg-muted)',
          marginBottom: 20,
          letterSpacing: '.1em',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div className="sg-logo-wall">
        {CUSTOMER_LOGOS.slice(0, count).map((logo) => (
          <div
            key={logo}
            style={{
              minHeight: 42,
              border: '1px solid var(--sg-line)',
              background: 'rgba(255, 253, 245, .58)',
              borderRadius: 4,
              color: 'var(--sg-ink-2)',
              fontSize: 12,
              textAlign: 'center',
              fontFamily: 'var(--sg-font-mono)',
              display: 'grid',
              placeItems: 'center',
              padding: '0 10px',
            }}
          >
            {logo}
          </div>
        ))}
      </div>
    </div>
  )
}

export function Stat({ num, label, accent }: { num: string; label: string; accent?: boolean }) {
  return (
    <div>
      <div
        style={{
          fontSize: 44,
          fontWeight: 600,
          letterSpacing: 0,
          color: accent ? 'var(--sg-accent)' : 'var(--sg-ink)',
          lineHeight: 1,
        }}
      >
        {num}
      </div>
      <div
        style={{
          fontSize: 12,
          color: 'var(--sg-muted)',
          fontFamily: 'var(--sg-font-mono)',
          textTransform: 'uppercase',
          letterSpacing: '.1em',
          marginTop: 8,
        }}
      >
        {label}
      </div>
    </div>
  )
}

export function Section({
  children,
  style,
  className,
}: {
  children: ReactNode
  style?: CSSProperties
  className?: string
}) {
  return (
    <section
      className={`sg-section-pad${className ? ' ' + className : ''}`}
      style={{
        padding: '80px 0',
        borderBottom: '1px solid var(--sg-line)',
        ...style,
      }}
    >
      {children}
    </section>
  )
}

export function Inner({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="sg-inner" style={style}>
      {children}
    </div>
  )
}
