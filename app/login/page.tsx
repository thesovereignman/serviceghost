import { LoginForm } from '@/components/auth/LoginForm'

export const metadata = {
  title: 'Sign in — Prospecting Hub',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Prospecting Hub</h1>
          <p className="text-sm text-muted-foreground">
            Enter the workspace password to sign in.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
