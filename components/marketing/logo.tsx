import Link from 'next/link'
import { GhostMark } from './ghost-mark'

interface LogoProps {
  inverted?: boolean
  size?: 'sm' | 'md'
}

/** Wordmark lockup — used where Image-based logo was. Prefer Nav components. */
export function Logo({ inverted = false, size = 'md' }: LogoProps) {
  const h = size === 'sm' ? 18 : 22
  return (
    <Link
      href="/"
      className="sg-lockup"
      style={{ color: inverted ? 'oklch(95.5% 0.018 90)' : 'oklch(22% 0.045 290)' }}
    >
      <GhostMark size={h} solid={inverted} />
      <span className="sg-wordmark" style={{ fontSize: size === 'sm' ? 18 : 21 }}>
        Service Ghost
      </span>
    </Link>
  )
}
