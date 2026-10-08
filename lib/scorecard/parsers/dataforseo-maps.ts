/**
 * Parser for DataForSEO Google Maps responses (serp/google/maps/live/advanced)
 */

export interface MapsListing {
  rank: number
  cid: string | null
  placeId: string | null
  name: string
  domain: string | null
  rating: number | null
  reviewCount: number
  photos: number
  isClaimed: boolean
  bookOnline: boolean
}

export interface ParsedMapsResult {
  keyword: string
  datetime: string | null
  items: MapsListing[]
}

export interface ListingId {
  cid?: string | null
  placeId?: string | null
}

export function parseMapsResponse(response: any): ParsedMapsResult {
  const task = response?.tasks?.[0]
  if (!task || task.status_code !== 20000) {
    throw new Error(`DataForSEO Maps API failed: ${task?.status_message ?? 'Unknown error'}`)
  }

  const result = task.result?.[0]
  const items: MapsListing[] = (result?.items ?? [])
    .filter((item: any) => item.type === 'maps_search')
    .map((item: any) => ({
      rank: item.rank_group,
      cid: item.cid ?? null,
      placeId: item.place_id ?? null,
      name: item.title ?? '',
      domain: item.domain ?? null,
      rating: item.rating?.value ?? null,
      reviewCount: item.rating?.votes_count ?? 0,
      photos: item.total_photos ?? 0,
      isClaimed: item.is_claimed === true,
      bookOnline: typeof item.book_online_url === 'string' && item.book_online_url.length > 0,
    }))

  return {
    keyword: result?.keyword ?? task.data?.keyword ?? '',
    datetime: result?.datetime ?? null,
    items,
  }
}

export function isSameListing(listing: ListingId, id: ListingId): boolean {
  return (!!id.cid && listing.cid === id.cid) || (!!id.placeId && listing.placeId === id.placeId)
}

/** Maps position of the listing, or null when it is not in the results */
export function findMapsRank(results: ParsedMapsResult, id: ListingId): number | null {
  return results.items.find(item => isSameListing(item, id))?.rank ?? null
}

export function topCompetitors(results: ParsedMapsResult, exclude: ListingId, count = 3): MapsListing[] {
  return results.items.filter(item => !isSameListing(item, exclude)).slice(0, count)
}

/** Deepest Maps position the search returned, i.e. how far down we looked */
export function mapsDepth(results: ParsedMapsResult): number {
  return results.items.reduce((max, item) => Math.max(max, item.rank), 0)
}

/**
 * Average Maps position across keywords. A keyword where the listing is missing counts
 * as one past the deepest position checked; null when it is missing everywhere.
 */
export function averageMapRank(ranks: Array<number | null>, depth: number): number | null {
  if (ranks.every(r => r === null)) return null
  return ranks.reduce<number>((sum, r) => sum + (r ?? depth + 1), 0) / ranks.length
}
