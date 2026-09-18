'use client'

import { Suspense } from 'react'
import { usePathname } from 'next/navigation'
import { isPrivatePlatformPath } from '@/lib/platform/private-path'
import { AttributionCapture } from '@/components/analytics/AttributionCapture'
import { PostHogPageView, PostHogProvider } from '@/components/analytics/PostHogProvider'

export function AnalyticsProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname && isPrivatePlatformPath(pathname)) return <>{children}</>
  return (
    <PostHogProvider>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      <AttributionCapture />
      {children}
    </PostHogProvider>
  )
}
