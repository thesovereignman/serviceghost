'use client'

import { Search, Moon, Sun, User, RefreshCw, MessageCircle } from 'lucide-react'
import type { ModuleId } from './CommandCenterShell'

interface Props {
  activeModule: ModuleId
  onModuleChange: (id: ModuleId) => void
  dark: boolean
  onToggleDark: () => void
}

const MODULES: { id: ModuleId; label: string }[] = [
  { id: 'mission', label: 'Mission' },
  { id: 'radar', label: 'Radar' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'reports', label: 'Reports' },
  { id: 'ai-cmo', label: 'AI CMO' },
]

const STATUS_CARDS = [
  { label: 'Workspace', value: 'ServiceGhost', sub: 'Solo operator' },
  { label: 'Mode', value: 'Demo', sub: 'Seed data' },
  { label: 'Status', value: 'Active', sub: 'Loop running', healthy: true },
]

export function CommandCenterHeader({ activeModule, onModuleChange, dark, onToggleDark }: Props) {
  const activeIdx = MODULES.findIndex((m) => m.id === activeModule)

  return (
    <div
      className="border-b px-4 lg:px-6 py-5"
      style={{ borderColor: 'var(--cc-border)', backgroundColor: 'var(--cc-surface)' }}
    >
      {/* Top row: eyebrow + controls */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-1" style={{ color: 'var(--cc-eyebrow)' }}>
            ServiceGhost Pipeline
          </p>
          <h1 className="text-3xl lg:text-4xl tracking-tight leading-tight" style={{ color: 'var(--cc-ink)' }}>
            <span className="font-extrabold">Command</span>{' '}
            <span className="font-normal" style={{ color: 'var(--cc-ink-2)' }}>Center</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--cc-ink-2)' }}>
            Signal → Strategy → Draft → Approve → Report
          </p>
        </div>

        {/* Top-right controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm border"
            style={{ borderColor: 'var(--cc-border)', color: 'var(--cc-ink-2)' }}
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>
          <button
            onClick={onToggleDark}
            className="w-9 h-9 flex items-center justify-center rounded-xl border transition-colors"
            style={{ borderColor: 'var(--cc-border)', color: 'var(--cc-ink-2)' }}
            aria-label="Toggle dark mode"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            className="w-9 h-9 flex items-center justify-center rounded-xl border"
            style={{ borderColor: 'var(--cc-border)', color: 'var(--cc-ink-2)' }}
            aria-label="Account"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {STATUS_CARDS.map((card) => (
          <div
            key={card.label}
            className="rounded-xl p-3"
            style={{ backgroundColor: 'var(--cc-canvas)', outline: '1px solid var(--cc-border)' }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--cc-ink-2)' }}>
              {card.label}
            </p>
            <p className="font-semibold text-sm" style={{ color: card.healthy ? 'var(--cc-healthy)' : 'var(--cc-ink)' }}>
              {card.value}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--cc-ink-2)' }}>{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Pill labels + action buttons */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {['Local service pipeline', 'Manual review', 'Approval-first agents'].map((label) => (
          <span
            key={label}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
            style={{ backgroundColor: 'var(--cc-ghost-tint)', color: 'var(--cc-eyebrow)' }}
          >
            {label}
          </span>
        ))}
        <div className="flex items-center gap-2 ml-auto">
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--cc-ink)' }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh loop
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border"
            style={{ borderColor: 'var(--cc-eyebrow)', color: 'var(--cc-eyebrow)' }}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Ask AI CMO
          </button>
        </div>
      </div>

      {/* Module switcher with sliding pill */}
      <div className="hidden lg:block">
        <div
          className="relative flex rounded-xl p-1"
          style={{ backgroundColor: 'var(--cc-canvas)' }}
          role="tablist"
        >
          {/* Sliding background pill */}
          <div
            className="absolute top-1 bottom-1 rounded-lg transition-transform duration-200 ease-out"
            style={{
              width: `calc(${100 / MODULES.length}% - 2px)`,
              transform: `translateX(calc(${activeIdx * 100}% + ${activeIdx * 2}px))`,
              backgroundColor: 'var(--cc-surface)',
              boxShadow: '0 1px 3px rgba(16,16,29,.08)',
            }}
          />
          {MODULES.map((m) => {
            const active = m.id === activeModule
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={active}
                onClick={() => onModuleChange(m.id)}
                className="relative flex-1 py-2 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2"
                style={{ color: active ? 'var(--cc-eyebrow)' : 'var(--cc-ink-2)' }}
              >
                {m.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
