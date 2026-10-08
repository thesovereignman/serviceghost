/**
 * Parser for DataForSEO Google Business Profile (my_business_info) responses
 */

export interface ParsedGBPResult {
  exists: boolean
  isClaimed: boolean
  placeId: string | null
  cid: string | null
  name: string | null
  address: string | null
  phone: string | null
  rating: number | null
  reviewCount: number | null
  categories: string[]
  hasHours: boolean
  photos: number
  website: string | null
  description: string | null
}

/**
 * Parse DataForSEO my_business_info response
 */
export function parseGBPResponse(response: any): ParsedGBPResult {
  const task = response.tasks?.[0]
  if (!task || task.status_code !== 20000) {
    return {
      exists: false,
      isClaimed: false,
      placeId: null,
      cid: null,
      name: null,
      address: null,
      phone: null,
      rating: null,
      reviewCount: null,
      categories: [],
      hasHours: false,
      photos: 0,
      website: null,
      description: null,
    }
  }
  
  const result = task.result?.[0]
  if (!result || !result.items || result.items.length === 0) {
    return {
      exists: false,
      isClaimed: false,
      placeId: null,
      cid: null,
      name: null,
      address: null,
      phone: null,
      rating: null,
      reviewCount: null,
      categories: [],
      hasHours: false,
      photos: 0,
      website: null,
      description: null,
    }
  }
  
  const item = result.items[0]
  
  return {
    exists: true,
    isClaimed: item.is_claimed ?? false,
    placeId: item.place_id ?? null,
    cid: item.cid ?? null,
    name: item.title ?? null,
    address: item.address ?? null,
    phone: item.phone ?? null,
    rating: item.rating?.value ?? null,
    reviewCount: item.rating?.votes_count ?? null,
    categories: [item.category, ...(item.additional_categories || [])].filter(Boolean),
    hasHours: item.work_hours != null && Object.keys(item.work_hours || {}).length > 0,
    photos: item.total_photos ?? 0,
    website: item.url ?? null,
    description: item.description ?? null,
  }
}
