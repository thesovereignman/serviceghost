'use client'

import { Suspense } from 'react'
import { AttributionCapture } from '@/components/analytics/AttributionCapture'
import { PostHogPageView, PostHogProvider } from '@/components/analytics/PostHogProvider'

export function AnalyticsProviders({ children }: { children: React.ReactNode }) {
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
