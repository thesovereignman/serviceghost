import { SignIn } from './sign-in'
export default function SignInPage() {
  return <section className="sg-room-narrow"><div className="sg-eyebrow">INVITATION-ONLY ACCESS</div><h1>Sign in to the Launch Room.</h1><p>Private workspace for invited Service Ghost accounts.</p><SignIn /><p className="sg-room-muted"><small>Use the email assigned to your workspace. Your sign-in link expires in 15 minutes and works once.</small></p></section>
}
