import Link from 'next/link'

/** Primary public CTA — free 15-minute call. Subline sits under the button. */
export function FixLeaksCta({
  href = '/book',
  className = 'sg-btn sg-btn-primary',
  style,
  align = 'start',
}: {
  href?: string
  className?: string
  style?: React.CSSProperties
  align?: 'start' | 'center' | 'end'
}) {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : align === 'end' ? 'flex-end' : 'flex-start',
        gap: 6,
      }}
    >
      <Link href={href} className={className} style={style}>
        Fix My Leaks with Jason
      </Link>
      <span
        style={{
          fontFamily: 'var(--sg-font-mono)',
          fontSize: 11,
          letterSpacing: '0.04em',
          color: 'var(--sg-muted)',
        }}
      >
        15 minutes, no obligation
      </span>
    </div>
  )
}
