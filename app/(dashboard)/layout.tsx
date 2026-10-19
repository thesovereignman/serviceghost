import Link from 'next/link'
import { SignOutButton } from '@/components/auth/SignOutButton'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 h-14 flex items-center gap-6">
          <span className="font-semibold text-sm">Prospecting Hub</span>
          <nav className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="/dashboard/command" className="hover:text-foreground transition-colors font-medium text-foreground">
              Command
            </Link>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <Link href="/dashboard/sourcing" className="hover:text-foreground transition-colors">
              Sourcing
            </Link>
            <Link href="/dashboard/prospects" className="hover:text-foreground transition-colors">
              Prospects
            </Link>
            <Link href="/dashboard/jobs" className="hover:text-foreground transition-colors">
              Jobs
            </Link>
            <Link href="/dashboard/leads" className="hover:text-foreground transition-colors">
              Leads
            </Link>
            <Link href="/dashboard/tenants" className="hover:text-foreground transition-colors">
              Tenants
            </Link>
            <Link href="/dashboard/giveaway" className="hover:text-foreground transition-colors">
              Giveaway
            </Link>
          </nav>
          <div className="ml-auto">
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
