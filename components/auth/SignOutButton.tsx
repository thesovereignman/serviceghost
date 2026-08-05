'use client'

import { useTransition } from 'react'
import { logoutAction } from '@/app/login/actions'
import { LogOut, Loader2 } from 'lucide-react'

export function SignOutButton() {
  const [isPending, startTransition] = useTransition()

  function handleClick() {
    startTransition(async () => {
      // logoutAction redirects server-side; nothing to do after.
      await logoutAction()
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
      aria-label="Sign out"
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <LogOut className="h-3.5 w-3.5" />
      )}
      Sign out
    </button>
  )
}
