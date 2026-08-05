'use client'

import Link from 'next/link'
import {
  Crosshair,
  Radar,
  Megaphone,
  CheckSquare,
  BarChart2,
  Bot,
  Search,
  Users,
  Briefcase,
  UserCheck,
  Building2,
} from 'lucide-react'
import type { ModuleId } from './CommandCenterShell'

interface NavItem {
  id: ModuleId
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const MODULES: NavItem[] = [
  { id: 'mission', label: 'Mission', icon: Crosshair },
  { id: 'radar', label: 'Radar', icon: Radar },
  { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
  { id: 'approvals', label: 'Approvals', icon: CheckSquare },
  { id: 'reports', label: 'Reports', icon: BarChart2 },
  { id: 'ai-cmo', label: 'AI CMO', icon: Bot },
]

const DEEP_LINKS = [
  { href: '/dashboard/sourcing', label: 'Sourcing', icon: Search },
  { href: '/dashboard/prospects', label: 'Prospects', icon: Users },
  { href: '/dashboard/jobs', label: 'Jobs', icon: Briefcase },
  { href: '/dashboard/leads', label: 'Leads', icon: UserCheck },
  { href: '/dashboard/tenants', label: 'Tenants', icon: Building2 },
]

interface Props {
  activeModule: ModuleId
  onNavigate: (id: ModuleId) => void
}

export function Sidebar({ activeModule, onNavigate }: Props) {
  return (
    <nav className="flex flex-col h-full" aria-label="Command Center navigation">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b" style={{ borderColor: 'var(--cc-border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--cc-eyebrow)' }}>
            <Crosshair className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm tracking-tight" style={{ color: 'var(--cc-ink)' }}>
            Service<span className="font-normal" style={{ color: 'var(--cc-ink-2)' }}>Ghost</span>
          </span>
        </div>
      </div>

      {/* Module nav */}
      <div className="flex-1 py-4 px-3 overflow-y-auto">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] mb-3 px-2" style={{ color: 'var(--cc-ink-2)' }}>
          Modules
        </p>
        <ul className="space-y-0.5">
          {MODULES.map(({ id, label, icon: Icon }) => {
            const active = id === activeModule
            return (
              <li key={id}>
                <button
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(id)}
                  className="w-full flex items-center gap-3 px-2 py-2.5 rounded-xl text-sm font-medium transition-all relative focus-visible:outline-none focus-visible:ring-2"
                  style={{
                    color: active ? 'var(--cc-eyebrow)' : 'var(--cc-ink-2)',
                    backgroundColor: active ? 'var(--cc-ghost-tint)' : 'transparent',
                  }}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                      style={{ backgroundColor: 'var(--cc-eyebrow)' }}
                    />
                  )}
                  <span
                    className="flex items-center justify-center w-7 h-7 rounded-lg flex-shrink-0"
                    style={{
                      backgroundColor: active ? 'var(--cc-eyebrow)' : 'var(--cc-border)',
                      color: active ? '#fff' : 'var(--cc-ink-2)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  {label}
                </button>
              </li>
            )
          })}
        </ul>

        {/* Deep-dive links */}
        <div className="mt-6">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] mb-3 px-2" style={{ color: 'var(--cc-ink-2)' }}>
            Data Views
          </p>
          <ul className="space-y-0.5">
            {DEEP_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-3 px-2 py-2 rounded-xl text-sm transition-colors"
                  style={{ color: 'var(--cc-ink-2)' }}
                >
                  <span className="flex items-center justify-center w-7 h-7 rounded-lg flex-shrink-0" style={{ backgroundColor: 'var(--cc-border)' }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: 'var(--cc-ink-2)' }} />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Foot gradient wash */}
      <div className="h-16 relative overflow-hidden border-t" style={{ borderColor: 'var(--cc-border)' }}>
        <div
          className="absolute inset-0 opacity-40"
          style={{ background: 'linear-gradient(to top, var(--cc-ghost-tint), transparent)' }}
        />
        <div className="relative flex items-center px-5 h-full">
          <p className="text-[11px]" style={{ color: 'var(--cc-ink-2)' }}>
            Human-in-the-loop · Approval-first
          </p>
        </div>
      </div>
    </nav>
  )
}
