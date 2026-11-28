'use client'

import { Suspense } from 'react'
import { PostHogPageView } from '@/components/analytics/PostHogProvider'

export function AnalyticsProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </>
  )
}
