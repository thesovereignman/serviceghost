import type { ScorecardRun } from '@/db/schema'

export function scorecardOverall(run: ScorecardRun | null): number | null {
  if (!run?.scores || typeof run.scores !== 'object') return null
  const scores = run.scores as Record<string, unknown>
  if ('overall' in scores && typeof scores.overall === 'number') return scores.overall
  return null
}

export function scorecardPhone(run: ScorecardRun | null): string | null {
  if (!run?.evidence || typeof run.evidence !== 'object') return null
  const evidence = run.evidence as Record<string, unknown>
  const html = evidence.html as Record<string, unknown> | undefined
  if (html && typeof html.phone === 'string' && html.phone.trim()) return html.phone.trim()
  return null
}

export function scoreTier(overall: number | null): 'hot' | 'warm' | 'cold' | null {
  if (overall === null) return null
  if (overall < 55) return 'hot'
  if (overall < 75) return 'warm'
  return 'cold'
}

export function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '')
  return `tel:${digits.startsWith('+') ? digits : digits.length === 10 ? `+1${digits}` : digits}`
}
