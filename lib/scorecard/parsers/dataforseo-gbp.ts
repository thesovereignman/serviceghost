/**
 * Parser for DataForSEO Google Business Profile (business_data/google/my_business_info) responses
 */

export interface ParsedGBPResult {
  exists: boolean
  fetchedAt: string | null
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
  services: string[]
}

const NOT_FOUND: ParsedGBPResult = {
  exists: false,
  fetchedAt: null,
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
  services: [],
}

export function parseGBPResponse(response: any): ParsedGBPResult {
  const task = response?.tasks?.[0]
  const result = task?.status_code === 20000 ? task.result?.[0] : null
  const item = result?.items?.[0]
  if (!item) {
    return { ...NOT_FOUND, fetchedAt: result?.datetime ?? null }
  }

  const timetable = item.work_time?.work_hours?.timetable ?? item.work_hours?.timetable ?? null
  // DataForSEO returns services: null when the listing lists none
  const services: string[] = (item.services ?? [])
    .map((s: any) => (typeof s === 'string' ? s : s?.title))
    .filter((s: unknown): s is string => typeof s === 'string' && s.length > 0)

  return {
    exists: true,
    fetchedAt: result.datetime ?? null,
    isClaimed: item.is_claimed === true,
    placeId: item.place_id ?? null,
    cid: item.cid ?? null,
    name: item.title ?? null,
    address: item.address ?? null,
    phone: item.phone ?? null,
    rating: item.rating?.value ?? null,
    reviewCount: item.rating?.votes_count ?? null,
    categories: [item.category, ...(item.additional_categories ?? [])].filter(Boolean),
    hasHours: timetable !== null && Object.keys(timetable).length > 0,
    photos: item.total_photos ?? 0,
    website: item.url ?? null,
    description: item.description ?? null,
    services,
  }
}
