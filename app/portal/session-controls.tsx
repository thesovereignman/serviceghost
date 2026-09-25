'use client'
import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

export function SessionControls() {
  const pathname = usePathname()
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  if (pathname === '/portal/sign-in') return null
  return <div><button type="button" disabled={pending} onClick={async () => {
    setPending(true); setError('')
    try {
      const result = await fetch('/api/platform-auth/sign-out', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      if (!result.ok) throw new Error('Sign-out failed')
      router.replace('/portal/sign-in'); router.refresh()
    } catch { setError('Sign-out could not be confirmed. Please retry.') }
    finally { setPending(false) }
  }}>{pending ? 'Signing out…' : 'Sign out'}</button>{error && <p role="alert">{error}</p>}</div>
}
