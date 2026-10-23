import type { ScorecardFindings, ScorecardScores, UltimateScorecardResult } from '../types'
import type { PullCache } from './pulls'

export type AutoflowJobStatus = 'queued' | 'running' | 'ready' | 'failed'

export type DirectoryStatus = 'found' | 'not_found' | 'not_checked' | 'cant_check'

export interface DirectoryRow {
  key: string
  name: string
  major: boolean
  status: DirectoryStatus
  note: string
  listingName?: string | null
}

export interface AiCard {
  engine: 'google_ai_overview' | 'chatgpt' | 'gemini' | 'perplexity'
  prompt: string
  kind: 'buyer' | 'brand'
  answered: boolean
  mentioned: boolean
  namedInstead: string[]
  text: string | null
  fetchedAt: string | null
  checked: boolean
}

export interface MapsGridKeyword {
  keyword: string
  points: number
  foundPoints: number
  leader: string | null
  leaderPoints: number
  grid: Array<Array<number | null>>
}

export interface SiteInspection {
  /** True only when a complete successful HTML response was available to inspect. */
  htmlAvailable: boolean
  finalUrl: string
  title: string | null
  h1: string | null
  businessNameGuess: string | null
  phones: string[]
  emails: string[]
  addressGuess: string | null
  cityGuess: string | null
  stateGuess: string | null
  hasTelLink: boolean
  telInHeader: boolean
  hasForm: boolean
  hasBookingWidget: boolean
  chatVendors: string[]
  hasClearCta: boolean
  viewportOk: boolean
  schemaTypes: string[]
  tracking: string[]
  cms: string | null
  logoUrl: string | null
  ogImageUrl: string | null
  themeColor: string | null
  sslValid: boolean | null
  httpsRedirect: boolean | null
  fetchedAt: string
}

export interface CostLogEntry {
  endpoint: string
  cost: number
  ok: boolean
  skipped?: boolean
  note?: string
}

export type { PullCache }

export interface V3Degradation {
  item: string
  reason: string
}

export interface V3PlanStep {
  title: string
  body: string
}

export interface V3Finding {
  title: string
  fact: string
  why: string
  receipt: string
}

export interface V3ReportPayload {
  version: '3.0'
  leadId: string
  businessName: string
  website: string
  websiteLabel: string
  trade: string
  market: string
  sampleArea: boolean
  city: string | null
  state: string | null
  capturedAt: string
  generatedAt: string
  measuredAtLabel: string
  verdict: string
  working: string | null
  findings: V3Finding[]
  plan: V3PlanStep[]
  result: UltimateScorecardResult
  site: SiteInspection | null
  ai: AiCard[]
  directories: DirectoryRow[]
  mapsGrid: {
    centerLabel: string
    lat: number | null
    lng: number | null
    spacingMiles: number
    keywords: MapsGridKeyword[]
  }
  competitors: Array<{
    name: string
    rating: number
    reviewCount: number
    photos: number
  }>
  gbp: {
    exists: boolean
    claimed: boolean | null
    name: string | null
    category: string | null
    hours: boolean
    photos: number
    rating: number | null
    reviewCount: number | null
    placeId: string | null
    address: string | null
    phone: string | null
    website: string | null
  }
  speed: {
    mobileScore: number | null
    desktopScore: number | null
    lcpMs: number | null
    cls: number | null
    source: string | null
  }
  costUsd: number
  costLog: CostLogEntry[]
  pulls?: PullCache
  notCheckedYet: string[]
  degradations: V3Degradation[]
  brandColor: string
}

export interface ScorecardTeaser {
  score: number
  grade: string
  earned: number
  measuredMax: number
  primaryLeak: string
  findings: string[]
  bookingUrl: string
  teaserPath: string
  businessName: string
  websiteLabel: string
}

export type { ScorecardFindings, ScorecardScores, UltimateScorecardResult }
