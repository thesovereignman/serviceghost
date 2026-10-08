/**
 * DataForSEO API client for Ultimate Scorecard
 * https://docs.dataforseo.com/v3/
 */

const DATAFORSEO_BASE_URL = 'https://api.dataforseo.com/v3'

interface DataForSEOAuth {
  login: string
  password: string
}

function getAuth(): DataForSEOAuth {
  const login = process.env.DATAFORSEO_LOGIN
  const password = process.env.DATAFORSEO_PASSWORD
  
  if (!login || !password) {
    throw new Error('DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD must be set')
  }
  
  return { login, password }
}

function makeBasicAuth(auth: DataForSEOAuth): string {
  return 'Basic ' + Buffer.from(`${auth.login}:${auth.password}`).toString('base64')
}

export interface MapsSearchRequest {
  keyword: string
  locationName: string // "Atlanta,Georgia,United States"
  languageCode?: string
  depth?: number
}

export interface AIOverviewRequest {
  keyword: string
  locationCode: number
  languageCode?: string
}

/**
 * Fetch Google Maps local results for a keyword + location
 * Cost: ~0.002 per request (from the attached fixture)
 */
export async function fetchMapsSearch(req: MapsSearchRequest): Promise<any> {
  const auth = getAuth()
  
  const payload = [{
    keyword: req.keyword,
    location_name: req.locationName,
    language_code: req.languageCode ?? 'en',
    depth: req.depth ?? 20,
    device: 'desktop',
    os: 'windows',
  }]
  
  const response = await fetch(
    `${DATAFORSEO_BASE_URL}/serp/google/maps/live/advanced`,
    {
      method: 'POST',
      headers: {
        'Authorization': makeBasicAuth(auth),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  )
  
  if (!response.ok) {
    throw new Error(`DataForSEO Maps API error: ${response.status} ${response.statusText}`)
  }
  
  return response.json()
}

/**
 * Fetch Google SERP organic results for a keyword
 */
export async function fetchOrganicSearch(req: MapsSearchRequest): Promise<any> {
  const auth = getAuth()
  
  const payload = [{
    keyword: req.keyword,
    location_name: req.locationName,
    language_code: req.languageCode ?? 'en',
    depth: req.depth ?? 20,
    device: 'desktop',
  }]
  
  const response = await fetch(
    `${DATAFORSEO_BASE_URL}/serp/google/organic/live/advanced`,
    {
      method: 'POST',
      headers: {
        'Authorization': makeBasicAuth(auth),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  )
  
  if (!response.ok) {
    throw new Error(`DataForSEO Organic API error: ${response.status} ${response.statusText}`)
  }
  
  return response.json()
}

/**
 * Fetch AI Overview (Google AI Overviews) for a keyword
 */
export async function fetchAIOverview(req: AIOverviewRequest): Promise<any> {
  const auth = getAuth()
  
  const payload = [{
    keyword: req.keyword,
    location_code: req.locationCode,
    language_code: req.languageCode ?? 'en',
  }]
  
  const response = await fetch(
    `${DATAFORSEO_BASE_URL}/serp/google/organic/live/advanced`,
    {
      method: 'POST',
      headers: {
        'Authorization': makeBasicAuth(auth),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  )
  
  if (!response.ok) {
    throw new Error(`DataForSEO AI Overview API error: ${response.status} ${response.statusText}`)
  }
  
  return response.json()
}

/**
 * Fetch business data (GBP info, reviews, etc.) via DataForSEO
 */
export async function fetchBusinessData(placeId: string): Promise<any> {
  const auth = getAuth()
  
  const payload = [{
    place_id: placeId,
  }]
  
  const response = await fetch(
    `${DATAFORSEO_BASE_URL}/business_data/google/my_business_info/live`,
    {
      method: 'POST',
      headers: {
        'Authorization': makeBasicAuth(auth),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  )
  
  if (!response.ok) {
    throw new Error(`DataForSEO Business Data API error: ${response.status} ${response.statusText}`)
  }
  
  return response.json()
}

/**
 * Fetch Google reviews for a place
 */
export async function fetchReviews(placeId: string, depth = 20): Promise<any> {
  const auth = getAuth()
  
  const payload = [{
    place_id: placeId,
    depth,
    sort_by: 'newest',
  }]
  
  const response = await fetch(
    `${DATAFORSEO_BASE_URL}/business_data/google/reviews/live`,
    {
      method: 'POST',
      headers: {
        'Authorization': makeBasicAuth(auth),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  )
  
  if (!response.ok) {
    throw new Error(`DataForSEO Reviews API error: ${response.status} ${response.statusText}`)
  }
  
  return response.json()
}
