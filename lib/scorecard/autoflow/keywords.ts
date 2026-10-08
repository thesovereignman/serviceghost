import type { SiteInspection } from './types'

const TRADE_KEYWORDS: Record<string, string[]> = {
  plumber: ['plumber', 'emergency plumber', 'water heater repair'],
  hvac: ['hvac', 'ac repair', 'furnace repair'],
  electrician: ['electrician', 'electrical repair', 'panel upgrade'],
  roofer: ['roofer', 'roof repair', 'roof replacement'],
  roofing: ['roofing company', 'roof repair', 'roof replacement'],
}

const TRADE_HINTS: Array<{ re: RegExp; trade: string }> = [
  { re: /plumb/i, trade: 'plumber' },
  { re: /hvac|air condition|heating|furnace/i, trade: 'hvac' },
  { re: /electric/i, trade: 'electrician' },
  { re: /roof/i, trade: 'roofer' },
  { re: /hvac|heating and cooling/i, trade: 'hvac' },
]

export interface KeywordSet {
  trade: string
  maps: string[]
  google: string[]
  buyerQuestions: string[]
  brandQuestion: string
}

export function pickKeywords(input: {
  businessName: string
  site: SiteInspection | null
  gbpCategory: string | null
  city: string | null
}): KeywordSet {
  const blob = [input.gbpCategory, input.site?.title, input.site?.h1, input.businessName]
    .filter(Boolean)
    .join(' ')
  let trade = 'home service'
  for (const hint of TRADE_HINTS) {
    if (hint.re.test(blob)) {
      trade = hint.trade
      break
    }
  }
  if (input.gbpCategory) {
    trade = input.gbpCategory.replace(/\s+contractor$/i, '').toLowerCase()
  }

  const city = input.city
  const mapsBase = TRADE_KEYWORDS[trade.split(' ')[0] ?? ''] ?? [trade, `best ${trade}`, `${trade} near me`]
  const maps = mapsBase.slice(0, 3).map((k) => (city ? `${k} ${city}` : k))
  const google = maps.slice(0, 3)
  const inCity = city ? ` in ${city}` : ''
  const buyerQuestions = [
    `Who is the best ${trade} to call${inCity}?`,
    `Who should I call for ${trade} service${inCity}?`,
    `Recommend a ${trade} company${inCity}`,
    `What ${trade} do people trust${inCity}?`,
  ]
  const brandQuestion = `What do you know about ${input.businessName}?`

  return { trade, maps, google, buyerQuestions, brandQuestion }
}

export function locationName(city: string | null, state: string | null): string {
  if (city && state) return `${city},${expandState(state)},United States`
  if (city) return `${city},United States`
  return 'United States'
}

function expandState(state: string): string {
  const map: Record<string, string> = {
    AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
    CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
    HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
    KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
    MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi',
    MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
    NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina',
    ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
    RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee',
    TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington',
    WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
  }
  const key = state.toUpperCase()
  return map[key] ?? state
}
