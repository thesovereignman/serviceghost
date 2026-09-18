'use client'
import { useState } from 'react'

export function SignIn() {
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  return <form onSubmit={async (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('/api/platform-auth/sign-in/magic-link', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(data.get('email')).trim().toLowerCase(), callbackURL: '/portal', errorCallbackURL: '/portal/sign-in' }),
      })
      setMessage(response.ok ? 'If this email has workspace access, a sign-in link is on its way.' : 'Sign-in is unavailable or too many links were requested. Please try again later.')
    } catch { setMessage('Unable to connect. Please try again.') }
    finally { setPending(false) }
  }}><label>Work email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label><button disabled={pending}>{pending ? 'Requesting link…' : 'Email my sign-in link'}</button><p role="status">{message}</p></form>
}
