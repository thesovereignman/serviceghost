interface LogoProps {
  inverted?: boolean
  size?: 'sm' | 'md'
}

export function Logo({ inverted, size = 'md' }: LogoProps) {
  const glyphSize = size === 'sm' ? 18 : 22
  const fontSize = size === 'sm' ? 13 : 14

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontWeight: 600,
        fontSize,
        color: inverted ? '#fff' : 'var(--sg-ink)',
        fontFamily: 'var(--sg-font-sans)',
        textDecoration: 'none',
      }}
    >
      {/* Ghost glyph — blob shape with two eye dots */}
      <div
        style={{
          width: glyphSize,
          height: glyphSize,
          borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
          background: inverted ? '#fff' : 'var(--sg-ink)',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '32%',
            left: '22%',
            width: '18%',
            height: '18%',
            background: inverted ? 'var(--sg-ink)' : '#f5f1e8',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '32%',
            right: '22%',
            width: '18%',
            height: '18%',
            background: inverted ? 'var(--sg-ink)' : '#f5f1e8',
            borderRadius: '50%',
          }}
        />
      </div>
      <span>Service Ghost</span>
    </div>
  )
}
