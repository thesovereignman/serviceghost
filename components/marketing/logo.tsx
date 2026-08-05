import Image from 'next/image'
import Link from 'next/link'

interface LogoProps {
  inverted?: boolean
  size?: 'sm' | 'md'
}

export function Logo({ inverted = false, size = 'md' }: LogoProps) {
  const h = size === 'sm' ? 28 : 34
  return (
    <Link
      href="/"
      className="sg-logo"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        textDecoration: 'none',
        color: inverted ? '#f5f0e3' : 'var(--sg-ink)',
      }}
    >
      <Image
        src={inverted ? '/brand/ghost-solid-reversed.svg' : '/brand/ghost-solid.svg'}
        alt=""
        width={h}
        height={h}
        priority
        unoptimized
      />
      <span
        style={{
          fontFamily: 'var(--sg-font-serif)',
          fontSize: size === 'sm' ? 18 : 22,
          letterSpacing: '-0.01em',
          lineHeight: 1,
        }}
      >
        Service Ghost
      </span>
    </Link>
  )
}
