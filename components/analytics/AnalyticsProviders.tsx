'use client'

import { Suspense } from 'react'
import { PostHogPageView, PostHogProvider } from '@/components/analytics/PostHogProvider'

export function AnalyticsProviders({ children }: { children: React.ReactNode }) {
  return (
    <PostHogProvider>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </PostHogProvider>
  )
}
