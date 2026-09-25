/**
 * Funnel event taxonomy for trade × problem × geography reporting.
 *
 * Front-end can reliably fire early events. Lifecycle events marked
 * `pendingExternal` need GHL / Cal.com / Stripe webhooks — do not simulate.
 */

export const FUNNEL_EVENTS = {
  scorecard_viewed: 'scorecard_viewed',
  scorecard_started: 'scorecard_started',
  scorecard_submitted: 'scorecard_submitted',
  launch_call_cta_clicked: 'launch_call_cta_clicked',
  launch_call_booked: 'launch_call_booked',
  deposit_cta_clicked: 'deposit_cta_clicked',
  deposit_started: 'deposit_started',
  deposit_paid: 'deposit_paid',
  install_completed: 'install_completed',
  ghost_agent_retained: 'ghost_agent_retained',
} as const

export type FunnelEvent = (typeof FUNNEL_EVENTS)[keyof typeof FUNNEL_EVENTS]

export const PENDING_EXTERNAL_EVENTS = [
  FUNNEL_EVENTS.launch_call_booked,
  FUNNEL_EVENTS.deposit_paid,
  FUNNEL_EVENTS.install_completed,
  FUNNEL_EVENTS.ghost_agent_retained,
] as const

export type FunnelProperties = {
  trade?: string
  geo?: string
  problem?: string
  landing_page?: string
  cta_location?: string
  campaign?: string
  offer?: string
  price?: number
  lead_source?: string
  scorecard_variant?: string
  surface?: string
}

export const DEFAULT_OFFER_PROPS = {
  offer: 'job-capture-launch',
  price: 4997,
} as const
