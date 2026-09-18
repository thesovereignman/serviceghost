import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { platformEnabled } from '@/lib/platform/auth'
import './portal.css'
import { SessionControls } from './session-controls'

export const metadata: Metadata = {
  title: 'Launch Room', robots: { index: false, follow: false },
  alternates: { canonical: null },
}
export const dynamic = 'force-dynamic'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  if (!platformEnabled()) notFound()
  return <div className="sg-room"><header className="sg-room-header"><Link href="/portal">Service Ghost</Link><span>Launch Room · Private workspace</span><SessionControls /></header><main>{children}</main></div>
}
