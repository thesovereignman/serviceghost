/**
 * Priority growth markets for Tier A/B Job Capture expansion.
 * Seed metros from Census Vintage 2025 + boom corridors (TX, NC, TN, AL, OK, ID)
 * plus core Tampa / San Francisco.
 */
import { OFFER } from '@/lib/commerce/offer'

export type Market = {
  slug: string
  name: string
  state: string
  stateCode: string
  /** Short region label for copy */
  region: string
  /** Why this market for phone-led trades */
  growthAngle: string
  /** Suburb / city exemplars for on-page proof of focus (not fake customers) */
  hotspots: string[]
  /** Trades that spike hardest here first */
  priorityTradeSlugs: string[]
  primaryKeywords: string[]
  secondaryKeywords: string[]
}

export const MARKETS: Market[] = [
  // Core
  {
    slug: 'tampa-fl',
    name: 'Tampa',
    state: 'Florida',
    stateCode: 'FL',
    region: 'Tampa Bay',
    growthAngle: 'Core Service Ghost market — money trades with heavy mobile and after-hours demand.',
    hotspots: ['Tampa', 'St. Petersburg', 'Clearwater', 'Brandon', 'Riverview'],
    priorityTradeSlugs: ['roofing', 'hvac', 'plumbing', 'electrical', 'restoration'],
    primaryKeywords: [
      'job capture Tampa contractors',
      'missed call booking Tampa roofers',
      'lead capture website Tampa HVAC',
    ],
    secondaryKeywords: ['Lead capture setup Tampa trades', 'after hours answering Tampa plumbers'],
  },
  {
    slug: 'san-francisco-ca',
    name: 'San Francisco',
    state: 'California',
    stateCode: 'CA',
    region: 'Bay Area',
    growthAngle: 'Core market — owner-ops who can’t miss high-ticket calls while on the tools.',
    hotspots: ['San Francisco', 'Oakland', 'San Jose', 'Peninsula', 'East Bay'],
    priorityTradeSlugs: ['electrical', 'plumbing', 'hvac', 'remodeling', 'pest-control'],
    primaryKeywords: [
      'job capture San Francisco contractors',
      'missed calls Bay Area trades',
      'lead capture website SF HVAC',
    ],
    secondaryKeywords: ['Lead capture Bay Area contractors', 'after hours booking San Francisco plumbers'],
  },

  // Texas
  {
    slug: 'dallas-fort-worth-tx',
    name: 'Dallas–Fort Worth',
    state: 'Texas',
    stateCode: 'TX',
    region: 'North Texas',
    growthAngle:
      'Census-leading suburban growth (Celina, Princeton, Melissa, Anna, Forney, McKinney) — new housing spikes garage door, pest, windows, fencing, and restoration demand.',
    hotspots: ['Celina', 'McKinney', 'Frisco', 'Princeton', 'Anna', 'Forney', 'Fort Worth', 'Mansfield'],
    priorityTradeSlugs: [
      'garage-doors',
      'pest-control',
      'windows-doors',
      'fencing',
      'restoration',
      'roofing',
      'hvac',
    ],
    primaryKeywords: [
      'job capture Dallas contractors',
      'missed call booking McKinney roofers',
      'lead capture website Frisco HVAC',
      'after hours garage door Fort Worth',
    ],
    secondaryKeywords: [
      'Lead capture DFW trades',
      'pest control booking Celina',
      'windows doors lead capture Plano',
    ],
  },
  {
    slug: 'houston-tx',
    name: 'Houston',
    state: 'Texas',
    stateCode: 'TX',
    region: 'Gulf Coast Texas',
    growthAngle:
      'West/north boom suburbs (Fulshear, Katy, Cypress, Conroe) plus storm/restoration urgency.',
    hotspots: ['Fulshear', 'Katy', 'Cypress', 'Conroe', 'The Woodlands', 'Pearland', 'Houston'],
    priorityTradeSlugs: ['restoration', 'roofing', 'hvac', 'plumbing', 'generators', 'tree-service'],
    primaryKeywords: [
      'job capture Houston contractors',
      'missed calls Katy HVAC',
      'lead capture website Fulshear roofers',
      'after hours restoration Houston',
    ],
    secondaryKeywords: ['Lead capture Houston trades', 'generator booking The Woodlands'],
  },
  {
    slug: 'austin-tx',
    name: 'Austin',
    state: 'Texas',
    stateCode: 'TX',
    region: 'Central Texas',
    growthAngle: 'Suburban expansion (Round Rock, Georgetown, Leander, Hutto, Kyle) drives remodel and exterior trades.',
    hotspots: ['Austin', 'Round Rock', 'Georgetown', 'Leander', 'Cedar Park', 'Hutto', 'Kyle'],
    priorityTradeSlugs: ['remodeling', 'hvac', 'electrical', 'solar', 'landscaping', 'fencing'],
    primaryKeywords: [
      'job capture Austin contractors',
      'missed calls Round Rock plumbers',
      'lead capture website Georgetown HVAC',
      'solar lead capture Austin',
    ],
    secondaryKeywords: ['Lead capture Austin trades', 'fencing booking Leander'],
  },
  {
    slug: 'san-antonio-tx',
    name: 'San Antonio',
    state: 'Texas',
    stateCode: 'TX',
    region: 'South Texas',
    growthAngle: 'City numeric growth plus Hill Country corridor (New Braunfels, Boerne) for exterior and HVAC.',
    hotspots: ['San Antonio', 'New Braunfels', 'Boerne', 'Schertz', 'Cibolo', 'San Marcos'],
    priorityTradeSlugs: ['hvac', 'plumbing', 'roofing', 'pest-control', 'concrete-paving'],
    primaryKeywords: [
      'job capture San Antonio contractors',
      'missed calls New Braunfels HVAC',
      'lead capture website San Antonio plumbers',
    ],
    secondaryKeywords: ['Lead capture San Antonio trades', 'pest control booking Boerne'],
  },

  // North Carolina
  {
    slug: 'charlotte-nc',
    name: 'Charlotte',
    state: 'North Carolina',
    stateCode: 'NC',
    region: 'Carolinas',
    growthAngle: 'Largest numeric city population gain nationally (Census 2024–2025) — metro-wide trade demand.',
    hotspots: ['Charlotte', 'Concord', 'Huntersville', 'Mooresville', 'Matthews', 'Gastonia'],
    priorityTradeSlugs: ['hvac', 'roofing', 'plumbing', 'remodeling', 'landscaping', 'garage-doors'],
    primaryKeywords: [
      'job capture for contractors Charlotte',
      'missed call booking Charlotte HVAC',
      'lead capture website Charlotte roofers',
      'after hours plumbing Charlotte',
    ],
    secondaryKeywords: ['Lead capture Charlotte trades', 'garage door booking Huntersville'],
  },
  {
    slug: 'raleigh-durham-nc',
    name: 'Raleigh–Durham',
    state: 'North Carolina',
    stateCode: 'NC',
    region: 'Research Triangle',
    growthAngle: 'Triangle suburbs (Cary, Apex, Holly Springs, Wake Forest) — new housing + remodel spike.',
    hotspots: ['Raleigh', 'Durham', 'Cary', 'Apex', 'Holly Springs', 'Wake Forest', 'Fuquay-Varina'],
    priorityTradeSlugs: ['hvac', 'electrical', 'remodeling', 'fencing', 'pest-control', 'flooring'],
    primaryKeywords: [
      'job capture Raleigh contractors',
      'missed calls Cary HVAC',
      'lead capture website Apex plumbers',
      'pest control booking Wake Forest',
    ],
    secondaryKeywords: ['Lead capture Triangle trades', 'remodeling consult booking Durham'],
  },

  // Tennessee
  {
    slug: 'nashville-tn',
    name: 'Nashville',
    state: 'Tennessee',
    stateCode: 'TN',
    region: 'Middle Tennessee',
    growthAngle: 'Strong numeric metro growth — Murfreesboro, Franklin, Spring Hill, Mt. Juliet belt.',
    hotspots: ['Nashville', 'Murfreesboro', 'Franklin', 'Spring Hill', 'Mt. Juliet', 'Gallatin', 'Clarksville'],
    priorityTradeSlugs: ['hvac', 'roofing', 'remodeling', 'landscaping', 'windows-doors', 'restoration'],
    primaryKeywords: [
      'job capture Nashville contractors',
      'missed calls Murfreesboro HVAC',
      'lead capture website Franklin roofers',
      'after hours restoration Nashville',
    ],
    secondaryKeywords: ['Lead capture Nashville trades', 'landscaping booking Spring Hill'],
  },
  {
    slug: 'knoxville-tn',
    name: 'Knoxville',
    state: 'Tennessee',
    stateCode: 'TN',
    region: 'East Tennessee',
    growthAngle: 'Steady metro growth with strong residential service demand.',
    hotspots: ['Knoxville', 'Maryville', 'Farragut', 'Oak Ridge'],
    priorityTradeSlugs: ['hvac', 'plumbing', 'roofing', 'tree-service', 'painting'],
    primaryKeywords: [
      'job capture Knoxville contractors',
      'missed calls Knoxville HVAC',
      'lead capture website Knoxville plumbers',
    ],
    secondaryKeywords: ['Lead capture Knoxville trades', 'tree service booking Maryville'],
  },
  {
    slug: 'chattanooga-tn',
    name: 'Chattanooga',
    state: 'Tennessee',
    stateCode: 'TN',
    region: 'Southeast Tennessee',
    growthAngle: 'Growing residential base — HVAC, roofing, and outdoor trades.',
    hotspots: ['Chattanooga', 'Cleveland', 'East Ridge', 'Hixson'],
    priorityTradeSlugs: ['hvac', 'roofing', 'landscaping', 'concrete-paving', 'fencing'],
    primaryKeywords: [
      'job capture Chattanooga contractors',
      'missed calls Chattanooga HVAC',
      'lead capture website Chattanooga roofers',
    ],
    secondaryKeywords: ['Lead capture Chattanooga trades'],
  },

  // Alabama
  {
    slug: 'huntsville-al',
    name: 'Huntsville',
    state: 'Alabama',
    stateCode: 'AL',
    region: 'North Alabama',
    growthAngle: 'State growth engine — Madison / Athens corridor with new construction trade demand.',
    hotspots: ['Huntsville', 'Madison', 'Athens', 'Decatur', 'Owens Cross Roads'],
    priorityTradeSlugs: ['hvac', 'electrical', 'garage-doors', 'fencing', 'pest-control', 'insulation'],
    primaryKeywords: [
      'job capture Huntsville contractors',
      'missed calls Madison HVAC',
      'lead capture website Huntsville electricians',
      'garage door booking Madison AL',
    ],
    secondaryKeywords: ['Lead capture Huntsville trades', 'pest control booking Athens AL'],
  },
  {
    slug: 'gulf-shores-foley-al',
    name: 'Foley–Gulf Shores',
    state: 'Alabama',
    stateCode: 'AL',
    region: 'Baldwin County / Gulf Coast',
    growthAngle: 'Foley ranked among the nation’s fastest-growing cities (Census % growth) — coastal + new-build demand.',
    hotspots: ['Foley', 'Gulf Shores', 'Orange Beach', 'Daphne', 'Fairhope', 'Spanish Fort'],
    priorityTradeSlugs: ['hvac', 'plumbing', 'restoration', 'pest-control', 'pool-spa', 'landscaping'],
    primaryKeywords: [
      'job capture Foley AL contractors',
      'missed calls Gulf Shores HVAC',
      'lead capture website Daphne plumbers',
      'pool service booking Orange Beach',
    ],
    secondaryKeywords: ['Lead capture Baldwin County trades', 'restoration booking Fairhope'],
  },
  {
    slug: 'birmingham-al',
    name: 'Birmingham',
    state: 'Alabama',
    stateCode: 'AL',
    region: 'Central Alabama',
    growthAngle: 'Suburban ring (Hoover, Trussville, Helena) — solid service-trade density.',
    hotspots: ['Birmingham', 'Hoover', 'Trussville', 'Vestavia Hills', 'Helena', 'Alabaster'],
    priorityTradeSlugs: ['hvac', 'plumbing', 'roofing', 'remodeling', 'painting'],
    primaryKeywords: [
      'job capture Birmingham contractors',
      'missed calls Hoover HVAC',
      'lead capture website Birmingham plumbers',
    ],
    secondaryKeywords: ['Lead capture Birmingham trades'],
  },

  // Oklahoma
  {
    slug: 'oklahoma-city-ok',
    name: 'Oklahoma City',
    state: 'Oklahoma',
    stateCode: 'OK',
    region: 'Central Oklahoma',
    growthAngle: 'OKC metro expansion (Edmond, Norman, Yukon, Mustang) — phone-led residential trades.',
    hotspots: ['Oklahoma City', 'Edmond', 'Norman', 'Moore', 'Yukon', 'Mustang'],
    priorityTradeSlugs: ['hvac', 'roofing', 'plumbing', 'garage-doors', 'pest-control', 'fencing'],
    primaryKeywords: [
      'job capture Oklahoma City contractors',
      'missed calls Edmond HVAC',
      'lead capture website Norman roofers',
      'garage door booking OKC',
    ],
    secondaryKeywords: ['Lead capture OKC trades', 'pest control booking Yukon'],
  },
  {
    slug: 'tulsa-ok',
    name: 'Tulsa',
    state: 'Oklahoma',
    stateCode: 'OK',
    region: 'Northeast Oklahoma',
    growthAngle: 'Tulsa metro suburbs (Broken Arrow, Owasso, Bixby) — strong residential service base.',
    hotspots: ['Tulsa', 'Broken Arrow', 'Owasso', 'Bixby', 'Jenks'],
    priorityTradeSlugs: ['hvac', 'plumbing', 'roofing', 'landscaping', 'concrete-paving'],
    primaryKeywords: [
      'job capture Tulsa contractors',
      'missed calls Broken Arrow HVAC',
      'lead capture website Tulsa plumbers',
    ],
    secondaryKeywords: ['Lead capture Tulsa trades', 'landscaping booking Owasso'],
  },

  // Idaho
  {
    slug: 'boise-id',
    name: 'Boise',
    state: 'Idaho',
    stateCode: 'ID',
    region: 'Treasure Valley',
    growthAngle:
      'Treasure Valley boom (Meridian, Nampa, Eagle, Kuna — Kuna on national % growth list) — exterior and HVAC heavy.',
    hotspots: ['Boise', 'Meridian', 'Nampa', 'Eagle', 'Kuna', 'Caldwell', 'Star'],
    priorityTradeSlugs: ['hvac', 'garage-doors', 'fencing', 'landscaping', 'roofing', 'windows-doors'],
    primaryKeywords: [
      'job capture Boise contractors',
      'missed calls Meridian HVAC',
      'lead capture website Kuna roofers',
      'fencing booking Eagle ID',
    ],
    secondaryKeywords: ['Lead capture Boise trades', 'garage door booking Nampa'],
  },
  {
    slug: 'coeur-d-alene-id',
    name: 'Coeur d’Alene',
    state: 'Idaho',
    stateCode: 'ID',
    region: 'North Idaho',
    growthAngle: 'North Idaho growth corridor (Post Falls, Hayden) — residential service and outdoor trades.',
    hotspots: ['Coeur d’Alene', 'Post Falls', 'Hayden'],
    priorityTradeSlugs: ['hvac', 'tree-service', 'landscaping', 'roofing', 'remodeling'],
    primaryKeywords: [
      'job capture Coeur d Alene contractors',
      'missed calls Post Falls HVAC',
      'lead capture website Coeur d Alene roofers',
    ],
    secondaryKeywords: ['Lead capture North Idaho trades'],
  },
  {
    slug: 'idaho-falls-id',
    name: 'Idaho Falls',
    state: 'Idaho',
    stateCode: 'ID',
    region: 'Eastern Idaho',
    growthAngle: 'Fast-growing eastern Idaho metro — HVAC, plumbing, and exterior demand.',
    hotspots: ['Idaho Falls', 'Ammon', 'Rexburg'],
    priorityTradeSlugs: ['hvac', 'plumbing', 'roofing', 'pest-control', 'fencing'],
    primaryKeywords: [
      'job capture Idaho Falls contractors',
      'missed calls Idaho Falls HVAC',
      'lead capture website Ammon plumbers',
    ],
    secondaryKeywords: ['Lead capture Idaho Falls trades'],
  },
]

export function getMarket(slug: string): Market | undefined {
  return MARKETS.find((m) => m.slug === slug)
}

export function marketPath(slug: string): string {
  return `/markets/${slug}`
}

export function marketsByState(): Record<string, Market[]> {
  return MARKETS.reduce<Record<string, Market[]>>((acc, m) => {
    const key = m.state
    if (!acc[key]) acc[key] = []
    acc[key].push(m)
    return acc
  }, {})
}

/** AEO FAQ seeds for metro pages (rendered + JSON-LD). */
export function marketFaqs(market: Market): { question: string; answer: string }[] {
  const hotspot = market.hotspots.slice(0, 3).join(', ')
  return [
    {
      question: `Does Service Ghost serve contractors in ${market.name}?`,
      answer: `Yes. Job Capture installs a mobile lead-capture website you own and covers missed and after-hours calls — the same leak pattern across ${market.region}${hotspot ? ` (including ${hotspot})` : ''}. Start with a free ${OFFER.scorecard.publicName}.`,
    },
    {
      question: `What trades in ${market.region} fit Job Capture?`,
      answer: `Any owner-op trade where after-hours calls and mobile booking decide who gets the job — roofing, HVAC, plumbing, electrical, plus adjacent niches like garage doors, pest, restoration, and more. Browse the full trade list on the Job Capture trades hub.`,
    },
    {
      question: `How do I start in ${market.name}?`,
      answer: `Get a free ${OFFER.scorecard.publicName} (human-reviewed, back within a day), then book a Launch Call. Job Capture Launch is $4,997 and goes live in 72 business hours of intake and access — or we work free until it is.`,
    },
  ]
}
