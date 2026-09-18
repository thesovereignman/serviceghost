'use client'
import Link from 'next/link'
export default function PortalError({ reset }: { reset: () => void }) {
  return <section className="sg-room-narrow"><h1>Workspace unavailable.</h1><p>We could not securely load this workspace. Your saved decisions have not been replaced with sample data.</p><button onClick={reset}>Try again</button><Link href="/portal/sign-in">Sign in again</Link></section>
}
