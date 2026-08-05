'use server'

import { z } from 'zod'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createSession, sessionCookieOptions, verifyPassword, SESSION_COOKIE } from '@/lib/auth/password'

const schema = z.object({
  password: z.string().min(1).max(200),
})

export type LoginActionResult =
  | { ok: true }
  | { ok: false; error: string }

export async function loginAction(input: unknown): Promise<LoginActionResult> {
  const parsed = schema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Invalid input' }

  if (!verifyPassword(parsed.data.password)) {
    // Constant-time delay-ish: do nothing extra. The constant-time compare
    // already covers the timing leak. Don't reveal "wrong password" vs
    // "user not found" — there's only one user.
    return { ok: false, error: 'Incorrect password' }
  }

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, createSession(), sessionCookieOptions(process.env.NODE_ENV === 'production'))

  return { ok: true }
}

/** Server action used by the SignOutButton. Clears the cookie + redirects. */
export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
  redirect('/login')
}
