export type DraftStatus = 'draft' | 'approved' | 'rejected' | 'archived'
export type Priority = 'P0' | 'P1' | 'P2'

export interface Metric {
  id: string
  label: string
  value: string
  delta: string
  deltaDir: 'up' | 'down'
  sentiment: 'healthy' | 'attention' | 'problem'
  sparkline?: number[]
}

export interface Signal {
  id: string
  category: 'performance' | 'account_health' | 'opportunity' | 'risk'
  severity: 'info' | 'warning' | 'critical'
  headline: string
  claim: string
  confidence: number
  source: string
}

export interface PainCluster {
  id: string
  title: string
  confidence: number
  body: string
  hook: string
}

export interface Campaign {
  id: string
  goal: string
  angle: string
  channels: string[]
  trackingPlan: string
  utm: string
}

export interface Guardrail {
  id: string
  label: string
  allowed: boolean
}

export interface Draft {
  id: string
  prospectName: string
  businessType: string
  typeTag: 'cold-email' | 'follow-up' | 'sms' | 'proposal'
  subject?: string
  body: string
  status: DraftStatus
  priority: Priority
  createdAt: Date
}

export interface Report {
  period: string
  recommendation: string
  sourceEvidence: string[]
  campaignSummary: string
  publishingWarning: string
}

export interface Recommendation {
  id: string
  title: string
  body: string
  priority: Priority
  status: 'pending' | 'in-review' | 'done'
}
