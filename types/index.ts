export type ProspectStatus =
  | 'sourced'
  | 'qualified'
  | 'generated'
  | 'reviewed'
  | 'sent'
  | 'replied'
  | 'closed'
  | 'dead'

export type QualificationTier = 'gold' | 'silver' | 'skip'

export type ScraperJobStatus = 'pending' | 'running' | 'succeeded' | 'failed'

export type ScorecardStatus = 'not_started' | 'in_progress' | 'completed' | 'delivered'

// Raw shape returned by Apify google-maps-scraper actor
export interface ApifyPlaceResult {
  placeId?: string
  title?: string
  categoryName?: string
  rating?: number
  reviewsCount?: number
  website?: string
  phone?: string
  address?: string
  url?: string
  // Additional fields from the actor that we don't use yet
  [key: string]: unknown
}

export interface SourcingFormData {
  niche: string
  city: string
  maxResults?: number
}
