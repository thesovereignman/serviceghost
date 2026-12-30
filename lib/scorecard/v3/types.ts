import type {
  V3CategoryKey,
  V3CheckStatus,
  V3Collection,
  DirectoryRowStatus,
} from './catalog'
import type { CompetitorData } from '../types'
import type { V2AiAnswer, V2MapsGridKeyword } from '../v2-data-loader'

export interface V3Receipt {
  source: string
  query?: string
  fetchedAt: string
}

export interface V3CheckResult {
  id: number
  key: string
  name: string
  category: V3CategoryKey | 'report'
  points: number
  earned: number
  status: V3CheckStatus
  collection: V3Collection
  note: string
  receipt?: V3Receipt
}

export interface V3CategoryScore {
  key: V3CategoryKey
  score: number | null
  measuredMax: number
  max: number
  checks: V3CheckResult[]
}

export interface V3Scores {
  total: number
  earnedPoints: number
  measuredMax: number
  rubricMax: number
  categories: Record<V3CategoryKey, V3CategoryScore>
}

export interface V3Brand {
  primary: string
  primaryText: string
  logoUrl: string | null
  logoMarkUrl: string | null
  faviconUrl: string | null
}

export interface V3NapSide {
  name: string
  address: string
  phone: string
}

export interface V3Finding {
  id: number
  title: string
  sentence: string
  consequence: string
  captureKey: string | null
}

export interface V3AiCard {
  engine: string
  prompt: string
  mentioned: boolean
  answered: boolean
  kind: 'buyer' | 'brand'
  rendering: boolean
  excerpt: string | null
}

export interface V3DirectoryRow {
  id: number
  name: string
  big: boolean
  status: DirectoryRowStatus
  note: string
  nameMatch: number | null
  addressMatch: number | null
  phoneMatch: number | null
}

export interface V3MapsTopRow {
  rank: number
  name: string
  rating: number | null
  reviewCount: number | null
  isYou: boolean
}

export interface V3LighthouseHealth {
  strategy: 'mobile' | 'desktop'
  performance: number
  seo: number
  loadTimeMs: number | null
  lcpMs: number | null
  cls: number | null
  inpMs: number | null
  shouldFix: string[]
  consider: string[]
  passed: string[]
}

export interface V3ReviewExample {
  initials: string
  stars: number
  text: string
  replied: boolean
  sourceName: string
}

export interface V3Capture {
  key: string
  kind: 'cert-error' | 'phone' | 'homepage' | 'other'
  src: string | null
  alt: string
  receipt: V3Receipt
  /** Render the Chrome interstitial from measured cert facts when src is null. */
  renderCertError?: boolean
}

export interface V3ScorecardRecord {
  schemaVersion: 3
  rubricVersion: string
  prospectId: string
  business: {
    name: string
    website: string | null
    websiteLabel: string | null
    market: string
    trade: string
    buyerQuestion: string
  }
  brand: V3Brand
  capturedAt: string
  generatedAt: string
  cover: {
    h1: string
    dek: string
    datedFact: string | null
  }
  verdict: string
  scores: V3Scores
  checks: V3CheckResult[]
  topFindings: V3Finding[]
  working: string | null
  plan: Array<{ title: string; detail: string }>
  ai: {
    buyerNamed: number
    buyerAsked: number
    answers: V2AiAnswer[]
    cards: V3AiCard[]
    namedInstead: Array<{ name: string; answers: number }>
    quote: { engine: string; prompt: string; text: string } | null
  }
  mapsGrid: {
    center: string
    centerLat: number | null
    centerLng: number | null
    spacingMiles: number | null
    keywords: V2MapsGridKeyword[]
    topByKeyword: Record<string, V3MapsTopRow[]>
  }
  nap: {
    website: V3NapSide
    google: V3NapSide
    mismatches: string[]
    namePct: number
    addressPct: number
    phonePct: number
  }
  directories: V3DirectoryRow[]
  gbp: {
    claimed: boolean
    active: boolean
    address: string | null
    phone: string | null
    website: string | null
    categories: string[]
    photos: number
    qaCount: number | null
    bookOnline: boolean
    coverPhotoUrl: string | null
    mapsUrl: string | null
  }
  reviews: {
    googleCount: number
    googleRating: number | null
    last90: number
    replyRate: number | null
    replyTimeBand: string | null
    positive: number
    negative: number
    volume: 'High' | 'Medium' | 'Low' | 'None'
    starBreakdown: Record<1 | 2 | 3 | 4 | 5, number> | null
    unanswered: V3ReviewExample[]
    positiveExamples: V3ReviewExample[]
    competitorExamples: V3ReviewExample[]
  }
  website: {
    platform: string | null
    server: string | null
    hosting: string | null
    sslExpiredOn: string | null
    sslDaysExpired: number | null
    chatVendor: string | null
    tracking: {
      ga4: string | null
      gtm: string | null
      metaPixel: boolean
      adsConversion: string | null
    }
    lighthouse: {
      mobile: V3LighthouseHealth | null
      desktop: V3LighthouseHealth | null
    }
  }
  captures: V3Capture[]
  competitors: CompetitorData[]
  competitorSearch: { keyword: string; location: string }
  /** Dashboard only. Never rendered on the public page. */
  internalLeadPriority: number
  notChecked: Array<{ key: string; name: string; reason: string }>
  blocked: Array<{ key: string; name: string; reason: string }>
}
