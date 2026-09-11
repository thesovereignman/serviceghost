export type ScorecardRunStatus =
  | 'queued'
  | 'collecting'
  | 'drafted'
  | 'sent'
  | 'held'
  | 'failed'

export type FixClass = 'Site' | 'Ghost' | 'Both'

export interface ScorecardLeak {
  title: string
  observation: string
  jobCost: string
  fixClass: FixClass
  evidenceRef?: string
}

export interface JobLeakScores {
  clickToCall: number
  aboveFoldCapture: number
  afterHoursPath: number
  estimateFollowUp: number
  speedTrust: number
  serviceGeoClarity: number
  formToCrm: number
}

export interface LocalDominanceScores {
  mapsReviewsVsLeader: number
  listingCompleteness: number
  hoursCoverage: number
  reviewSiteGap: number
  geoQueryOwnership: number
}

export interface ScorecardScores {
  jobLeak: JobLeakScores
  localDominance: LocalDominanceScores
  jobLeakAvg: number
  localDominanceAvg: number
  overall: number
}

export interface HtmlEvidence {
  url: string
  httpStatus: number | null
  finalUrl: string | null
  htmlLength: number
  title: string | null
  metaDescription: string | null
  canonical: string | null
  lang: string | null
  h1Count: number
  telLinkCount: number
  formCount: number
  mailtoCount: number
  jsonLdCount: number
  parkedSignals: string[]
  hasAfterHoursKeywords: boolean
  hasBookScheduleKeywords: boolean
  hasServiceAreaKeywords: boolean
  robotsStatus: number | null
  sitemapStatus: number | null
  /** Best phone found on homepage (tel: link or text pattern) */
  phone: string | null
  error?: string
}

export interface PagespeedEvidence {
  mobile: number | null
  desktop: number | null
  sslValid: boolean | null
}

export interface DataForSeoEvidence {
  available: boolean
  businessName: string | null
  rating: number | null
  reviewCount: number | null
  category: string | null
  city: string | null
  hoursPresent: boolean
  photosCount: number | null
  rankedKeywordsSample: string[]
  competitorReviewCount: number | null
  error?: string
}

export interface ScorecardEvidence {
  collectedAt: string
  websiteUrl: string
  html: HtmlEvidence
  pagespeed: PagespeedEvidence
  dataforseo: DataForSeoEvidence
}

export interface QualityFlags {
  httpNotOk: boolean
  parkedDomain: boolean
  collectorsPartial: boolean
  leaksUnder3: boolean
  autoSendBlocked: boolean
  reasons: string[]
}

export type RecommendedSku =
  | 'Job Capture Launch $4,997'
  | 'Website Launch $1,997'
  | 'Ghost Agent $997 + $497/mo'

export interface ScorecardGeneration {
  scores: ScorecardScores
  leaks: ScorecardLeak[]
  recommendedSku: RecommendedSku
  teaserHtml: string
  pitchMd: string
  playbookMd: string
}
