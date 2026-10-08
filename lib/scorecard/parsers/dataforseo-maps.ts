/**
 * Parser for DataForSEO Google Maps responses
 */

import type { CompetitorData } from '../types'

export interface ParsedMapsResult {
  items: Array<{
    rank: number
    placeId: string
    name: string
    domain: string | null
    rating: number
    reviewCount: number
    phone: string | null
    address: string | null
    categories: string[]
    isClaimed: boolean
    hours: Record<string, any> | null
    photos: number
  }>
  totalResults: number
}

/**
 * Parse DataForSEO Maps SERP response
 */
export function parseMapsResponse(response: any): ParsedMapsResult {
  const task = response.tasks?.[0]
  if (!task || task.status_code !== 20000) {
    throw new Error(`DataForSEO Maps API failed: ${task?.status_message ?? 'Unknown error'}`)
  }
  
  const result = task.result?.[0]
  if (!result) {
    return { items: [], totalResults: 0 }
  }
  
  const items = (result.items || [])
    .filter((item: any) => item.type === 'maps_search')
    .map((item: any) => ({
      rank: item.rank_absolute,
      placeId: item.place_id,
      name: item.title,
      domain: item.domain,
      rating: item.rating?.value ?? 0,
      reviewCount: item.rating?.votes_count ?? 0,
      phone: item.phone,
      address: item.address,
      categories: [item.category, ...(item.additional_categories || [])].filter(Boolean),
      isClaimed: item.is_claimed ?? false,
      hours: item.work_hours,
      photos: item.total_photos ?? 0,
    }))
  
  return {
    items,
    totalResults: result.items_count ?? 0,
  }
}

/**
 * Find a business in Maps results by name (fuzzy match)
 */
export function findBusinessInMaps(
  results: ParsedMapsResult,
  businessName: string
): { rank: number; item: ParsedMapsResult['items'][0] } | null {
  const normalized = businessName.toLowerCase().replace(/[^a-z0-9]/g, '')
  
  for (const item of results.items) {
    const itemNormalized = item.name.toLowerCase().replace(/[^a-z0-9]/g, '')
    
    if (itemNormalized.includes(normalized) || normalized.includes(itemNormalized)) {
      return { rank: item.rank, item }
    }
  }
  
  return null
}

/**
 * Extract top 3 competitors from Maps results (excluding the target business)
 */
export function extractTop3Competitors(
  results: ParsedMapsResult,
  excludeBusinessName?: string
): Partial<CompetitorData>[] {
  let items = results.items
  
  if (excludeBusinessName) {
    const normalized = excludeBusinessName.toLowerCase().replace(/[^a-z0-9]/g, '')
    items = items.filter(item => {
      const itemNormalized = item.name.toLowerCase().replace(/[^a-z0-9]/g, '')
      return !(itemNormalized.includes(normalized) || normalized.includes(itemNormalized))
    })
  }
  
  return items.slice(0, 3).map(item => ({
    rank: item.rank,
    placeId: item.placeId,
    name: item.name,
    rating: item.rating,
    reviewCount: item.reviewCount,
    photos: item.photos,
    // reviewVelocity90d, ownerResponseRate, hasBooking, hasChat, psiScore will be enriched later
  }))
}

/**
 * Calculate average Maps rank across multiple keywords
 */
export function calculateAvgMapRank(
  keywordResults: Array<{ keyword: string; rank: number | null }>
): number | null {
  const validRanks = keywordResults.map(r => r.rank).filter((r): r is number => r !== null)
  
  if (validRanks.length === 0) {
    return null
  }
  
  return validRanks.reduce((sum, rank) => sum + rank, 0) / validRanks.length
}
