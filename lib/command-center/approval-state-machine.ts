import type { Draft, DraftStatus } from './schema'

const TERMINAL: DraftStatus[] = ['approved', 'rejected', 'archived']

export function canTransition(from: DraftStatus, to: DraftStatus): boolean {
  if (TERMINAL.includes(from)) return false
  if (from === 'draft') return TERMINAL.includes(to)
  return false
}

export function transition(draft: Draft, to: DraftStatus): Draft {
  if (!canTransition(draft.status, to)) {
    throw new Error(`Cannot transition from ${draft.status} to ${to}`)
  }
  return { ...draft, status: to }
}

export function queueCounts(drafts: Draft[]): Record<DraftStatus, number> {
  return drafts.reduce(
    (acc, d) => ({ ...acc, [d.status]: acc[d.status] + 1 }),
    { draft: 0, approved: 0, rejected: 0, archived: 0 } as Record<DraftStatus, number>,
  )
}
