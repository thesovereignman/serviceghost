import { ApifyClient } from 'apify-client'
import type { ApifyPlaceResult } from '@/types'

// Actor IDs — verified against https://apify.com/store on 2026-05-09.
// Note: CLAUDE.md (and an earlier version of this file) referenced
// `compass/google-maps-scraper`, which does not exist. The actual
// Google Maps actor ID is `compass/crawler-google-places` — same author,
// different name. The product page is titled "Google Maps Scraper" but
// the API ID uses the older "crawler-google-places" slug.
const ACTORS = {
  googleMaps: 'compass/crawler-google-places',
  reviews: 'compass/Google-Maps-Reviews-Scraper',
  websiteCrawler: 'apify/website-content-crawler',
} as const

function getClient(): ApifyClient {
  if (!process.env.APIFY_TOKEN) {
    throw new Error('APIFY_TOKEN is not set')
  }
  return new ApifyClient({ token: process.env.APIFY_TOKEN })
}

export interface StartGoogleMapsRunOptions {
  niche: string
  city: string
  maxResults?: number
  webhookUrl: string
  webhookSecret: string
}

export interface ApifyRunResult {
  runId: string
  datasetId: string
}

export async function startGoogleMapsScrape(
  opts: StartGoogleMapsRunOptions
): Promise<ApifyRunResult> {
  const client = getClient()

  const input = {
    searchStringsArray: [`${opts.niche} in ${opts.city}`],
    locationQuery: opts.city,
    maxCrawledPlacesPerSearch: opts.maxResults ?? 50,
    language: 'en',
    countryCode: 'us',
  }

  const run = await client.actor(ACTORS.googleMaps).start(input, {
    webhooks: [
      {
        eventTypes: ['ACTOR.RUN.SUCCEEDED', 'ACTOR.RUN.FAILED'],
        requestUrl: opts.webhookUrl,
        payloadTemplate: JSON.stringify({
          eventType: '{{eventType}}',
          runId: '{{runId}}',
          datasetId: '{{defaultDatasetId}}',
          actorId: '{{actorId}}',
          secret: opts.webhookSecret,
        }),
      },
    ],
  })

  return { runId: run.id, datasetId: run.defaultDatasetId ?? '' }
}

export async function fetchDatasetItems(datasetId: string): Promise<ApifyPlaceResult[]> {
  const client = getClient()
  const dataset = await client.dataset(datasetId).listItems({ clean: true })
  return dataset.items as ApifyPlaceResult[]
}

export function normalizePlace(raw: ApifyPlaceResult, niche: string, city: string) {
  return {
    placeId: raw.placeId ?? null,
    name: String(raw.title ?? '').trim(),
    niche,
    city,
    address: raw.address ?? null,
    phone: raw.phone ?? null,
    websiteUrl: raw.website ?? null,
    rating: raw.rating != null ? String(raw.rating) : null,
    reviewCount: raw.reviewsCount ?? null,
    hasWebsite: Boolean(raw.website),
    status: 'sourced' as const,
  }
}
