/**
 * Parser for DataForSEO Google organic SERP responses (serp/google/organic/live/advanced),
 * including the AI Overview block, plus DataForSEO Labs ranked_keywords.
 */

export interface OrganicSerp {
  keyword: string
  datetime: string | null
  organic: Array<{ rank: number; domain: string; url: string; title: string }>
  localPack: Array<{ rank: number; title: string; cid: string | null }>
  aiOverview: {
    shown: boolean
    text: string
    /** Businesses the AI answer links to, in the order it names them */
    businessesNamed: string[]
    /** Every URL the answer links to or cites */
    urls: string[]
  }
}

export function parseOrganicSerp(response: any): OrganicSerp {
  const task = response?.tasks?.[0]
  const result = task?.result?.[0]
  const items: any[] = result?.items ?? []

  const organic = items
    .filter(i => i.type === 'organic')
    .map(i => ({ rank: i.rank_group, domain: i.domain ?? '', url: i.url ?? '', title: i.title ?? '' }))

  const localPack = items
    .filter(i => i.type === 'local_pack')
    .map(i => ({ rank: i.rank_group, title: i.title ?? '', cid: i.cid ?? null }))

  const aio = items.find(i => i.type === 'ai_overview')
  const elements: any[] = aio?.items ?? []
  const links: any[] = elements.flatMap(e => e.links ?? [])
  const text = elements.map(e => e.text ?? '').filter(Boolean).join('\n')
  const linkedNames = links.map(l => l.title).filter((t): t is string => typeof t === 'string' && t.length > 0)
  const namesFromPack = localPack.map(p => p.title).filter(title => title && text.includes(title))

  return {
    keyword: result?.keyword ?? task?.data?.keyword ?? '',
    datetime: result?.datetime ?? null,
    organic,
    localPack,
    aiOverview: {
      shown: aio !== undefined,
      text,
      businessesNamed: unique(linkedNames.length > 0 ? linkedNames : namesFromPack),
      urls: unique([
        ...links.map(l => l.url),
        ...(aio?.references ?? []).map((r: any) => r.url),
      ].filter((u): u is string => typeof u === 'string')),
    },
  }
}

/** Organic position of the first result on `domain`, or null when it is not in the results */
export function findOrganicRank(serp: OrganicSerp, domain: string): number | null {
  const target = bareDomain(domain)
  const hit = serp.organic.find(o => bareDomain(o.domain) === target)
  return hit?.rank ?? null
}

/** Deepest organic position the SERP returned, i.e. how far down we looked */
export function organicDepth(serp: OrganicSerp): number {
  return serp.organic.reduce((max, o) => Math.max(max, o.rank), 0)
}

/**
 * Whether a `site:<directory> "<business>"` search found a listing: a result on the
 * directory's domain whose title contains the business name.
 */
export function directoryListingFound(serp: OrganicSerp, directoryDomain: string, businessName: string): boolean {
  const dir = bareDomain(directoryDomain)
  const name = normalizeName(businessName)
  return serp.organic.some(o => {
    const host = bareDomain(o.domain)
    return (host === dir || host.endsWith(`.${dir}`)) && normalizeName(o.title).includes(name)
  })
}

export interface RankedKeyword {
  keyword: string
  rank: number
  url: string
}

/** DataForSEO Labs ranked_keywords: searches the domain ranks for, best position first */
export function parseRankedKeywords(response: any): RankedKeyword[] {
  const items: any[] = response?.tasks?.[0]?.result?.[0]?.items ?? []
  return items
    .map(i => ({
      keyword: i.keyword_data?.keyword ?? '',
      rank: i.ranked_serp_element?.serp_item?.rank_group,
      url: i.ranked_serp_element?.serp_item?.url ?? '',
    }))
    .filter((k): k is RankedKeyword => k.keyword !== '' && typeof k.rank === 'number')
    .sort((a, b) => a.rank - b.rank)
}

export function bareDomain(domain: string): string {
  return domain.toLowerCase().replace(/^https?:\/\//, '').replace(/^(www\.|m\.)+/, '').split('/')[0]
}

export function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}
