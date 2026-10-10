'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CSSProperties, ReactNode } from 'react'
import { buildCtaClickedProperties } from '@/lib/analytics/events'
import { captureEvent } from '@/lib/analytics/posthog'

export function TrackedLink({
  href,
  ctaId,
  ctaText,
  children,
  className,
  style,
  target,
  rel,
}: {
  href: string
  ctaId: string
  ctaText: string
  children: ReactNode
  className?: string
  style?: CSSProperties
  target?: string
  rel?: string
}) {
  const pathname = usePathname()

  return (
    <Link
      href={href}
      className={className}
      style={style}
      target={target}
      rel={rel}
      data-attr={ctaId}
      data-cta-id={ctaId}
      onClick={() => {
        captureEvent(
          'cta_clicked',
          buildCtaClickedProperties({
            ctaId,
            ctaText,
            page: pathname || '',
            destination: href,
          })
        )
      }}
    >
      {children}
    </Link>
  )
}
