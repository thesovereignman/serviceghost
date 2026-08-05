'use client'

import { useState } from 'react'
import type { Metric, Signal, PainCluster, Campaign, Guardrail, Draft, Report, Recommendation } from '@/lib/command-center/schema'
import { Sidebar } from './Sidebar'
import { CommandCenterHeader } from './CommandCenterHeader'
import { ContextRail } from './ContextRail'
import { ModuleMission } from './ModuleMission'
import { ModuleRadar } from './ModuleRadar'
import { ModuleCampaigns } from './ModuleCampaigns'
import { ModuleApprovals } from './ModuleApprovals'
import { ModuleReports } from './ModuleReports'
import { ModuleAiCmo } from './ModuleAiCmo'

export type ModuleId = 'mission' | 'radar' | 'campaigns' | 'approvals' | 'reports' | 'ai-cmo'
export type Mode = 'live' | 'demo' | 'tutorial'

interface Props {
  metrics: Metric[]
  signals: Signal[]
  painClusters: PainCluster[]
  campaign: Campaign
  guardrails: Guardrail[]
  initialDrafts: Draft[]
  report: Report
  recommendations: Recommendation[]
}

export function CommandCenterShell({
  metrics,
  signals,
  painClusters,
  campaign,
  guardrails,
  initialDrafts,
  report,
  recommendations,
}: Props) {
  const [activeModule, setActiveModule] = useState<ModuleId>('mission')
  const [mode, setMode] = useState<Mode>('demo')
  const [dark, setDark] = useState(false)
  const [drafts, setDrafts] = useState<Draft[]>(initialDrafts)

  return (
    <div className={`command-center ${dark ? 'dark' : ''}`}>
      <div
        className="min-h-screen"
        style={{ backgroundColor: 'var(--cc-canvas)', color: 'var(--cc-ink)' }}
      >
        {/* 3-column grid: sidebar · center · context rail */}
        <div className="grid min-h-screen lg:grid-cols-[232px_minmax(0,1fr)_300px]">
          {/* Sidebar */}
          <aside className="hidden lg:flex flex-col border-r" style={{ borderColor: 'var(--cc-border)', backgroundColor: 'var(--cc-surface)' }}>
            <Sidebar activeModule={activeModule} onNavigate={setActiveModule} />
          </aside>

          {/* Main content */}
          <main className="flex flex-col min-h-screen">
            {/* Mobile horizontal scroll nav */}
            <div className="lg:hidden flex items-center gap-1 px-4 py-2 border-b overflow-x-auto" style={{ borderColor: 'var(--cc-border)', backgroundColor: 'var(--cc-surface)' }}>
              <MobileModuleStrip active={activeModule} onSelect={setActiveModule} />
            </div>

            <CommandCenterHeader
              activeModule={activeModule}
              onModuleChange={setActiveModule}
              dark={dark}
              onToggleDark={() => setDark((d) => !d)}
            />

            <div className="flex-1 p-4 lg:p-6">
              {activeModule === 'mission' && (
                <ModuleMission metrics={metrics} recommendations={recommendations} />
              )}
              {activeModule === 'radar' && (
                <ModuleRadar signals={signals} painClusters={painClusters} />
              )}
              {activeModule === 'campaigns' && (
                <ModuleCampaigns campaign={campaign} guardrails={guardrails} />
              )}
              {activeModule === 'approvals' && (
                <ModuleApprovals drafts={drafts} onDraftsChange={setDrafts} />
              )}
              {activeModule === 'reports' && (
                <ModuleReports report={report} />
              )}
              {activeModule === 'ai-cmo' && (
                <ModuleAiCmo guardrails={guardrails} />
              )}
            </div>
          </main>

          {/* Context rail */}
          <aside className="hidden lg:block border-l" style={{ borderColor: 'var(--cc-border)' }}>
            <ContextRail mode={mode} onModeChange={setMode} />
          </aside>
        </div>

        {/* Context rail bottom on mobile */}
        <div className="lg:hidden border-t" style={{ borderColor: 'var(--cc-border)' }}>
          <ContextRail mode={mode} onModeChange={setMode} compact />
        </div>
      </div>
    </div>
  )
}

const MOBILE_MODULES: { id: ModuleId; label: string }[] = [
  { id: 'mission', label: 'Mission' },
  { id: 'radar', label: 'Radar' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'reports', label: 'Reports' },
  { id: 'ai-cmo', label: 'AI CMO' },
]

function MobileModuleStrip({ active, onSelect }: { active: ModuleId; onSelect: (id: ModuleId) => void }) {
  return (
    <>
      {MOBILE_MODULES.map((m) => (
        <button
          key={m.id}
          aria-pressed={active === m.id}
          onClick={() => onSelect(m.id)}
          className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all"
          style={{
            backgroundColor: active === m.id ? 'var(--cc-eyebrow)' : 'transparent',
            color: active === m.id ? '#fff' : 'var(--cc-ink-2)',
          }}
        >
          {m.label}
        </button>
      ))}
    </>
  )
}
