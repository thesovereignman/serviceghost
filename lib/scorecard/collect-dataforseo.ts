import { env } from '@/lib/env'
import type { DataForSeoEvidence } from './types'

function authHeader(): string | null {
  const login = env.DATAFORSEO_LOGIN
  const password = env.DATAFORSEO_PASSWORD
  if (!login || !password) return null
  return `Basic ${Buffer.from(`${login}:${password}`).toString('base64')}`
}

async function postDataForSeo<T>(path: string, body: unknown): Promise<T | null> {
  const auth = authHeader()
  if (!auth) return null

  try {
    const res = await fetch(`https://api.dataforseo.com${path}`, {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

function domainFromUrl(websiteUrl: string): string {
  try {
    const host = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`).hostname
    return host.replace(/^www\./, '')
  } catch {
    return websiteUrl.replace(/^https?:\/\//, '').split('/')[0]
  }
}

interface RankedKeywordsResponse {
  tasks?: Array<{
    result?: Array<{
      items?: Array<{
        keyword_data?: { keyword?: string }
      }>
    }>
  }>
}

interface BusinessListingsResponse {
  tasks?: Array<{
    result?: Array<{
      items?: Array<{
        title?: string
        rating?: { value?: number }
        reviews_count?: number
        category?: string
        address?: string
        work_time?: { work_hours?: { timetable?: unknown } }
        main_image?: string
        logo?: string
      }>
    }>
  }>
}

export async function collectDataForSeoEvidence(websiteUrl: string): Promise<DataForSeoEvidence> {
  const empty: DataForSeoEvidence = {
    available: false,
    businessName: null,
    rating: null,
    reviewCount: null,
    category: null,
    city: null,
    hoursPresent: false,
    photosCount: null,
    rankedKeywordsSample: [],
    competitorReviewCount: null,
  }

  if (!authHeader()) return empty

  const domain = domainFromUrl(websiteUrl)
  empty.available = true

  const keywordsBody = [
    {
      target: domain,
      location_name: 'United States',
      language_name: 'English',
      limit: 20,
    },
  ]

  const kwRes = await postDataForSeo<RankedKeywordsResponse>(
    '/v3/dataforseo_labs/google/ranked_keywords/live',
    keywordsBody
  )

  if (kwRes?.tasks?.[0]?.result?.[0]?.items) {
    empty.rankedKeywordsSample = kwRes.tasks[0].result[0].items
      .map((i) => i.keyword_data?.keyword)
      .filter((k): k is string => Boolean(k))
      .slice(0, 15)
  }

  const listingsBody = [
    {
      keyword: domain,
      location_name: 'United States',
      language_name: 'English',
      depth: 5,
    },
  ]

  const listRes = await postDataForSeo<BusinessListingsResponse>(
    '/v3/business_data/google/my_business_info/live',
    listingsBody
  )

  const item = listRes?.tasks?.[0]?.result?.[0]?.items?.[0]
  if (item) {
    empty.businessName = item.title ?? null
    empty.rating = item.rating?.value ?? null
    empty.reviewCount = item.reviews_count ?? null
    empty.category = item.category ?? null
    if (item.address) {
      const cityMatch = item.address.match(/,\s*([^,]+),\s*[A-Z]{2}/)
      empty.city = cityMatch?.[1]?.trim() ?? null
    }
    empty.hoursPresent = Boolean(item.work_time?.work_hours?.timetable)
    empty.photosCount = item.main_image || item.logo ? 1 : 0
  }

  return empty
}
