/**
 * Generate a per-prospect v2 scorecard record from a call-prep fixture pack.
 *
 * Usage:
 *   npx tsx scripts/generate-v2-scorecard.ts <prospectId> <packDir>
 *
 * <packDir> is an unzipped call-prep pack (manifest.json, fixtures/, fixtures-website/,
 * treg/, maps-grid.json, mobile.json, cro.json, ...). Packs stay outside the repo; only
 * lib/scorecard/v2-data/<prospectId>.json ships, plus the regenerated static registry
 * lib/scorecard/v2-data/index.ts.
 *
 * Findings are built with the shared parsers in lib/scorecard/parsers and scored with the
 * shared scoreUltimate(). Email auth runs the shared checkEmailAuth() against the pack's
 * recorded DNS-over-HTTPS answers instead of live DNS.
 *
 * Fixtures read from <packDir>/fixtures (DataForSEO request params are in each file's tasks[0].data):
 *   gbp-*.json                          POST /v3/business_data/google/my_business_info/live
 *   reviews-*.json                      POST /v3/business_data/google/reviews/task_post + task_get (depth 50, newest)
 *   maps_live_advanced__*.json          POST /v3/serp/google/maps/live/advanced (one per trade keyword, depth 20)
 *   serp-*.json                         POST /v3/serp/google/organic/live/advanced (load_async_ai_overview)
 *   ai_chatgpt_llm_responses_live__*    POST /v3/ai_optimization/chat_gpt/llm_responses/live (gpt-4.1-mini, web_search)
 *   labs_ranked_keywords_live__*        POST /v3/dataforseo_labs/google/ranked_keywords/live
 *   backlinks_summary_live__*           POST /v3/backlinks/summary/live
 *   organic_live_advanced__site_*       POST /v3/serp/google/organic/live/advanced ("site:<directory> <name>")
 *   dns-<name>-<type>.json              GET  https://dns.google/resolve?name=<name>&type=<TXT|MX>
 * Plus <packDir>/mobile.json, cro.json, treg/nap-yelp-bing.json, maps-grid.json and the
 * saved homepage HTML (JSON-LD check).
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import type {
  CompetitorData,
  Finding,
  ScorecardFindings,
  ScorecardScores,
  UltimateScorecardResult,
} from '../lib/scorecard/types'
import type {
  V2AiAnswer,
  V2Directory,
  V2MapsGridKeyword,
  V2ScorecardRecord,
} from '../lib/scorecard/v2-data-loader'
import { scoreUltimate } from '../lib/scorecard/scoring'
import { parseMapsResponse, findBusinessInMaps, calculateAvgMapRank } from '../lib/scorecard/parsers/dataforseo-maps'
import { parseGBPResponse } from '../lib/scorecard/parsers/dataforseo-gbp'
import { parseReviewsResponse, type ParsedReviewsResult } from '../lib/scorecard/parsers/dataforseo-reviews'
import { parseAIOverviewFromSERP } from '../lib/scorecard/parsers/dataforseo-ai'
import { checkEmailAuth, type EmailAuthResult } from '../lib/scorecard/fetchers/dns'

interface DirectorySearch {
  name: string
  domain: string
  fixture: string | null
  /** Set when the recorded query cannot find this directory (e.g. wrong domain). */
  invalidReason?: string
}

interface ProspectConfig {
  name: string
  /** Name used to find the business in Maps results and directory titles */
  matchName: string
  domain: string
  website: string
  websiteLabel: string
  market: string
  trade: string
  buyerQuestion: string
  verdict: string
  rankMaps: string[]
  competitorMaps: string
  gbp: string
  ownReviews: string | null
  competitorReviews: string[]
  serp: string[]
  chatgpt: string[]
  labs: string
  backlinks: string
  homeHtml: string
  /** cro.json form_present only says a form exists; this records whether it is on the homepage */
  formOnHomepage: boolean
  directories: DirectorySearch[]
  /** Directories checked outside DataForSEO (treg/nap-yelp-bing.json) */
  tregDirectories: Array<{ name: string; key: 'yelp' | 'bing_maps' }>
  notChecked: string[]
  nap:
    | { kind: 'compare' }
    | { kind: 'none_published'; note: string }
  /** Where the maps-grid.json 5x5 grid is centred, completing "centred on ..." */
  gridCenter: string
  /**
   * Completes "when buyers in {location} search Google Maps".
   * Omit to use the Maps fixture location (first two comma-separated parts).
   */
  mapsLocation?: string
  /** Suffix on the Map pack rank note. Omit for "(searched in {mapsLocation})." */
  mapsRankNote?: string
  /** Pack file holding the recorded certificate (openssl x509 -dates output), if one was saved */
  sslCert: string | null
  /** Plain-English wording of the recorded website evidence (cro.json / mobile.json) */
  websiteNotes: {
    tapToCall: string
    form: string
    chat: string
    offer: string
    /** One-sentence version for the top findings */
    contact: string
  }
  /** Findings shown at the top of the page, in this order */
  topFindings: TopFindingKey[]
}

type TopFindingKey = 'ssl' | 'gbp' | 'ai' | 'grid' | 'nap' | 'contact'

const PROSPECTS: Record<string, ProspectConfig> = {
  '51d29370-2667-4876-b062-d6fce081b48f': {
    name: 'Advanced Prop Tech',
    matchName: 'Advanced Prop Tech',
    domain: 'advancedproptech.com',
    website: 'https://www.advancedproptech.com/',
    websiteLabel: 'advancedproptech.com',
    market: 'Atlanta, GA',
    trade: 'Commercial low-voltage, access control and security cameras',
    buyerQuestion: 'an access control or security camera installer in Atlanta',
    verdict: 'Not showing up when people ask ChatGPT or Google AI for an access control installer in Atlanta',
    rankMaps: [
      'maps_live_advanced__access_control_installation_7d8d.json',
      'maps_live_advanced__security_camera_installation_fc8b.json',
      'maps_live_advanced__commercial_low_voltage_contractor_984e.json',
    ],
    competitorMaps: 'maps_live_advanced__access_control_installation_7d8d.json',
    gbp: 'gbp-advanced-prop-tech.json',
    ownReviews: 'reviews-advanced-prop-tech.json',
    competitorReviews: [
      'reviews-security-one-services.json',
      'reviews-true-protection.json',
      'reviews-electrician-atlanta.json',
    ],
    serp: ['serp-access-control-atlanta.json', 'serp-best-access-control-atlanta.json', 'serp-cctv-atlanta.json'],
    chatgpt: [
      'ai_chatgpt_llm_responses_live__best_access_control_installer_atlanta_4b01.json',
      'ai_chatgpt_llm_responses_live__best_commercial_low_voltage_apartments_atlanta_1277.json',
    ],
    labs: 'labs_ranked_keywords_live__advancedproptech.com_b0f2.json',
    backlinks: 'backlinks_summary_live__advancedproptech.com_eca0.json',
    homeHtml: 'fixtures-website/crawl/home.html',
    formOnHomepage: false,
    directories: [
      { name: 'Yelp', domain: 'yelp.com', fixture: 'organic_live_advanced__site_yelp_advanced_prop_tech_2ffb.json' },
      { name: 'BBB', domain: 'bbb.org', fixture: 'organic_live_advanced__site_bbb_advanced_prop_tech_d219.json' },
      { name: 'Angi', domain: 'angi.com', fixture: 'organic_live_advanced__site_angi_advanced_prop_tech_4a18.json' },
      { name: 'Nextdoor', domain: 'nextdoor.com', fixture: 'organic_live_advanced__site_nextdoor_advanced_prop_tech_0030.json' },
    ],
    tregDirectories: [{ name: 'Bing Maps', key: 'bing_maps' }],
    notChecked: ['Facebook', 'Apple Maps'],
    nap: { kind: 'compare' },
    gridCenter: 'your Google profile address on Roswell Rd',
    sslCert: 'fixtures-website/ssl-cert-www.txt',
    topFindings: ['ssl', 'ai', 'grid', 'nap', 'contact'],
    websiteNotes: {
      tapToCall:
        'Your phone number, (470) 470-6964, is plain text in the footer and on the contact page. It is not a tap-to-call link anywhere, so people on phones have to copy it by hand.',
      form:
        'Your contact page has a form (name, email, phone, company, project, message), but the homepage has none, and there is no way to book a time online.',
      chat: 'A chat widget loads on every page ("Hi there! Have a question? Chat with us here.").',
      offer:
        'No free quote, site survey or assessment is offered. The only homepage button, "Get Started", sits just below the first screen, and the menu has no Contact or Quote button ("Contact Us" is tucked inside a dropdown).',
      contact:
        'Your phone number, (470) 470-6964, is not a tap-to-call link anywhere, and the first button on your homepage sits below the first screen on a phone.',
    },
  },
  '6d7c0a3a-4202-4d6a-a193-a5cf84c51027': {
    name: 'Proceed Access',
    matchName: 'Proceed Access',
    domain: 'proceedaccess.com',
    website: 'https://www.proceedaccess.com/us',
    websiteLabel: 'proceedaccess.com',
    market: 'US (online store; no city stated on the site)',
    trade: 'Online store for commercial turnstiles and walk-through metal detectors',
    buyerQuestion: 'a place to buy commercial turnstiles or walk-through metal detectors',
    verdict: 'Buyers asking ChatGPT or Google where to buy turnstiles are sent to other suppliers',
    rankMaps: [
      'maps_live_advanced__turnstile_supplier.json',
      'maps_live_advanced__security_turnstile_installation.json',
      'maps_live_advanced__walk_through_metal_detector.json',
    ],
    competitorMaps: 'maps_live_advanced__security_turnstile_installation.json',
    gbp: 'gbp-proceed-access.json',
    ownReviews: null,
    competitorReviews: [
      'reviews-classic-entry-systems.json',
      'reviews-pro-access-systems.json',
      'reviews-ptr-control-systems.json',
    ],
    serp: [
      'serp-commercial-turnstile-supplier-us.json',
      'serp-buy-optical-turnstile-us.json',
      'serp-walk-through-metal-detector-for-sale-us.json',
    ],
    chatgpt: [
      'ai_chatgpt_llm_responses_live__where_buy_turnstiles_metal_detectors_online_us.json',
      'ai_chatgpt_llm_responses_live__best_walk_through_metal_detector_supplier_us.json',
    ],
    labs: 'labs_ranked_keywords_live__proceedaccess.com.json',
    backlinks: 'backlinks_summary_live__proceedaccess.com.json',
    homeHtml: 'fixtures-website/www_proceedaccess_com_us.html',
    formOnHomepage: false,
    directories: [
      { name: 'Yelp', domain: 'yelp.com', fixture: 'organic_live_advanced__site_yelp_proceed_access.json' },
      // Recorded search used site:bbb.com (wrong domain), so BBB is not scored.
      { name: 'BBB', domain: 'bbb.org', fixture: null },
      { name: 'Angi', domain: 'angi.com', fixture: 'organic_live_advanced__site_angi_proceed_access.json' },
      { name: 'Nextdoor', domain: 'nextdoor.com', fixture: 'organic_live_advanced__site_nextdoor_proceed_access.json' },
    ],
    tregDirectories: [{ name: 'Bing Maps', key: 'bing_maps' }],
    notChecked: ['Facebook', 'Apple Maps'],
    nap: {
      kind: 'none_published',
      note: 'No phone number or street address is published on your site, a Google profile or any directory, so there is nothing for Google to match.',
    },
    gridCenter: 'a sample grid around Atlanta, Georgia (the site does not name a city)',
    mapsLocation: 'this sample area around Atlanta, Georgia (your site does not name a city)',
    mapsRankNote:
      ' (sample Google Maps searches around Atlanta, Georgia — your site does not name a city).',
    sslCert: null,
    topFindings: ['gbp', 'ai', 'contact', 'grid'],
    websiteNotes: {
      tapToCall:
        'No phone number is published anywhere on the site. The only contact is an email link (info@proceedaccess.com) at the very bottom of the homepage.',
      form:
        'There is no contact or quote form on the homepage (only a sign-in), and no way to book time with the engineers the site promises ("Engineer support on demand").',
      chat: 'There is no chat or text widget on your homepage.',
      offer:
        'The homepage shows no prices, promotion, free shipping or quote offer. The top banner has no button; the first button ("View all") is below the first screen.',
      contact:
        'Your homepage has no phone number, contact form or chat. The only way to reach you is an email link at the very bottom of the page.',
    },
  },
  '50ff724e-7be5-4f4a-91ce-9a272bc75b10': {
    name: 'American Pipelining Solutions',
    matchName: 'American Pipelining Solutions',
    domain: 'americanpipeliningsolutions.com',
    website: 'https://www.americanpipeliningsolutions.com/',
    websiteLabel: 'americanpipeliningsolutions.com',
    market: 'Anderson, SC',
    trade: 'CIPP lining supplies, trenchless equipment and installer training',
    buyerQuestion: 'a CIPP lining supplier in Anderson, South Carolina',
    verdict: 'No quote form, booking or chat on the homepage — visitors have to call — and emails you send can be marked as spam',
    rankMaps: [
      'maps_live_advanced__cipp_lining_supplies.json',
      'maps_live_advanced__plumbing_supply_store.json',
    ],
    competitorMaps: 'maps_live_advanced__plumbing_supply_store.json',
    gbp: 'gbp-american-pipelining-solutions.json',
    ownReviews: 'reviews-american-pipelining-solutions.json',
    competitorReviews: [
      'reviews-anderson-winnelson.json',
      'reviews-prosource-plumbing-supply.json',
      'reviews-johnstone-supply.json',
    ],
    serp: [
      'serp-cipp-lining-supplies.json',
      'serp-trenchless-pipe-lining-anderson.json',
      'serp-plumbing-supply-anderson.json',
    ],
    chatgpt: [],
    labs: 'labs_ranked_keywords_live__americanpipeliningsolutions.com.json',
    backlinks: 'backlinks_summary_live__americanpipeliningsolutions.com.json',
    homeHtml: 'fixtures-website/home.html',
    formOnHomepage: false,
    directories: [
      { name: 'Yelp', domain: 'yelp.com', fixture: 'organic_live_advanced__site_yelp_aps.json' },
      { name: 'BBB', domain: 'bbb.org', fixture: 'organic_live_advanced__site_bbb_aps.json' },
      { name: 'Angi', domain: 'angi.com', fixture: 'organic_live_advanced__site_angi_aps.json' },
      { name: 'Nextdoor', domain: 'nextdoor.com', fixture: 'organic_live_advanced__site_nextdoor_aps.json' },
    ],
    tregDirectories: [{ name: 'Bing Maps', key: 'bing_maps' }],
    notChecked: ['Facebook', 'Apple Maps'],
    nap: { kind: 'compare' },
    gridCenter: 'your Google profile address on Camson Road',
    mapsLocation: 'Anderson, South Carolina',
    sslCert: 'fixtures-website/ssl-cert-www.txt',
    topFindings: ['contact'],
    websiteNotes: {
      tapToCall:
        'Your phone number, (888) 258-9359, is a tap-to-call link at the top of the homepage, so people on phones can call without copying it.',
      form:
        'There is no contact or quote form on the homepage or contact page, and no way to book a time online.',
      chat: 'There is no chat or text widget on your homepage.',
      offer:
        'The homepage menu has a CONTACT button above the first screen, but no free quote, training slot or assessment is offered.',
      contact:
        'There is no quote form, booking link or chat on your homepage. People can tap (888) 258-9359, but they cannot send an enquiry without calling.',
    },
  },
  '2c54f035-5eb5-4a9d-9a4b-1945175e1bfc': {
    name: 'Mission Plumbing',
    matchName: 'Mission Plumbing',
    domain: 'missionplumbingllc.com',
    website: 'https://missionplumbingllc.com/',
    websiteLabel: 'missionplumbingllc.com',
    market: 'McCordsville, IN',
    trade: 'Residential plumbing, water heaters and drain service',
    buyerQuestion: 'a plumber in McCordsville or Indianapolis',
    verdict: 'Not showing up when people ask ChatGPT, Gemini or Perplexity for a plumber in McCordsville or an emergency plumber in Indianapolis',
    rankMaps: [
      'maps_live_advanced__plumber.json',
      'maps_live_advanced__emergency_plumber.json',
      'maps_live_advanced__water_heater_repair.json',
    ],
    competitorMaps: 'maps_live_advanced__plumber.json',
    gbp: 'gbp-mission-plumbing.json',
    ownReviews: 'reviews-mission-plumbing.json',
    competitorReviews: [
      'reviews-hope-plumbing.json',
      'reviews-mr-plumber.json',
      'reviews-acme-plumbing.json',
    ],
    serp: [
      'serp-plumber-mccordsville.json',
      'serp-emergency-plumber-indianapolis.json',
      'serp-water-heater-indianapolis.json',
    ],
    chatgpt: [],
    labs: 'labs_ranked_keywords_live__missionplumbingllc.com.json',
    backlinks: 'backlinks_summary_live__missionplumbingllc.com.json',
    homeHtml: 'fixtures-website/home.html',
    formOnHomepage: false,
    directories: [
      { name: 'Yelp', domain: 'yelp.com', fixture: 'organic_live_advanced__site_yelp_mission.json' },
      { name: 'BBB', domain: 'bbb.org', fixture: 'organic_live_advanced__site_bbb_mission.json' },
      { name: 'Angi', domain: 'angi.com', fixture: 'organic_live_advanced__site_angi_mission.json' },
      { name: 'Nextdoor', domain: 'nextdoor.com', fixture: 'organic_live_advanced__site_nextdoor_mission.json' },
    ],
    tregDirectories: [{ name: 'Bing Maps', key: 'bing_maps' }],
    notChecked: ['Facebook', 'Apple Maps'],
    nap: { kind: 'compare' },
    gridCenter: 'McCordsville, Indiana',
    mapsLocation: 'Indianapolis, Indiana',
    sslCert: 'fixtures-website/ssl-cert-www.txt',
    topFindings: ['ai', 'contact'],
    websiteNotes: {
      tapToCall:
        'Your phone number, (317) 426-1090, is a tap-to-call button ("Click to Call") on the homepage, so people on phones can call without copying it.',
      form:
        'Online booking through Housecall Pro is on the homepage ("Click to Schedule"). The homepage also has a one-field form that is not a quote form.',
      chat: 'There is no chat or text widget on your homepage.',
      offer:
        'The homepage offers financing and a Click to Schedule button above the first screen on a phone.',
      contact:
        'Tap-to-call and online booking both work, but there is no chat, and the only homepage form is a one-field box that is not a quote form.',
    },
  },
  '3dd7530b-e3b2-413f-9fd5-9505a1a8baf0': {
    name: 'Your Own BPO',
    matchName: 'Your Own BPO',
    domain: 'virtualagentos.com',
    website: 'https://yourownbpo.virtualagentos.com/',
    websiteLabel: 'yourownbpo.virtualagentos.com',
    market: 'Cebu, Philippines',
    trade: 'BPO / virtual assistant agency (CebuVA / VirtualAgentOS)',
    buyerQuestion: 'a BPO or virtual assistant agency in Cebu',
    verdict: 'No Google Business Profile, and buyers asking ChatGPT, Gemini or Perplexity for a BPO in Cebu are sent to other companies',
    rankMaps: [
      'maps_live_advanced__bpo_company.json',
      'maps_live_advanced__call_center.json',
      'maps_live_advanced__virtual_assistant_agency.json',
    ],
    competitorMaps: 'maps_live_advanced__bpo_company.json',
    gbp: 'gbp-your-own-bpo.json',
    ownReviews: null,
    competitorReviews: [
      'reviews-logix-bpo.json',
      'reviews-stark-bpo.json',
      'reviews-contactpoint360.json',
    ],
    serp: [
      'serp-bpo-company-cebu.json',
      'serp-virtual-assistant-agency-cebu.json',
      'serp-cebuva.json',
    ],
    chatgpt: [],
    labs: 'labs_ranked_keywords_live__virtualagentos.com.json',
    backlinks: 'backlinks_summary_live__virtualagentos.com.json',
    homeHtml: 'fixtures-website/home.html',
    formOnHomepage: true,
    directories: [
      { name: 'Yelp', domain: 'yelp.com', fixture: 'organic_live_advanced__site_yelp_bpo.json' },
      { name: 'BBB', domain: 'bbb.org', fixture: 'organic_live_advanced__site_bbb_bpo.json' },
      { name: 'Angi', domain: 'angi.com', fixture: 'organic_live_advanced__site_angi_bpo.json' },
      { name: 'Nextdoor', domain: 'nextdoor.com', fixture: 'organic_live_advanced__site_nextdoor_bpo.json' },
    ],
    tregDirectories: [{ name: 'Bing Maps', key: 'bing_maps' }],
    notChecked: ['Facebook', 'Apple Maps'],
    nap: {
      kind: 'none_published',
      note: 'No phone number or street address is published on your site, a Google profile or any directory, so there is nothing for Google to match.',
    },
    gridCenter: 'Cebu City, Philippines (IT Park area)',
    mapsLocation: 'Cebu, Philippines',
    sslCert: 'fixtures-website/ssl-cert-www.txt',
    topFindings: ['gbp', 'ai', 'contact', 'grid'],
    websiteNotes: {
      tapToCall:
        'No phone number is published anywhere on the homepage, so there is nothing to tap.',
      form:
        'The homepage has a six-field form, but there is no way to book a time online.',
      chat: 'There is no chat or text widget on your homepage.',
      offer:
        'The first homepage button, "CLAIM YOUR OWN BPO", sits below the first screen on a phone.',
      contact:
        'Your homepage has no phone number. The first button, "CLAIM YOUR OWN BPO", sits below the first screen on a phone.',
    },
  },
}

/** The parts of a DataForSEO response this script reads */
interface DfsResponse<Item = unknown> {
  tasks?: Array<{
    data?: Record<string, unknown>
    result?: Array<{ datetime?: string; items?: Item[] | null } | null> | null
  }>
}

interface SerpItem {
  type?: string
  domain?: string
  title?: string
}

interface LabsItem {
  keyword_data?: { keyword?: string }
  ranked_serp_element?: { serp_item?: { rank_group?: number } }
}

interface NapSource {
  phone?: string | null
  address?: string | null
}

interface GridKeywordSummary {
  points: number
  found_points: number
  top1_counts?: Record<string, number>
  grid: Array<Array<number | null>>
}

interface LlmEngineResult {
  status_code?: number
  mentioned?: boolean
  competitors_named?: string[]
  answer_excerpt?: string
}

interface LlmPrompt {
  prompt_id?: string
  prompt: string
  type: 'buyer_intent' | 'brand' | string
  engines: Record<string, LlmEngineResult>
}

interface LlmPack {
  top_competitors_named?: Array<[string, number]>
  prompts: LlmPrompt[]
}

const LLM_ENGINES = ['chatgpt', 'gemini', 'perplexity'] as const
const LLM_LABEL: Record<(typeof LLM_ENGINES)[number], string> = {
  chatgpt: 'ChatGPT',
  gemini: 'Gemini',
  perplexity: 'Perplexity',
}
const LLM_SCORE_SOURCE: Record<(typeof LLM_ENGINES)[number], 'openai' | 'perplexity'> = {
  chatgpt: 'openai',
  gemini: 'openai',
  perplexity: 'perplexity',
}

/** Other prospects that must never appear in competitor or AI-named lists. */
function isExcludedProspect(name: string): boolean {
  return /power access|atlanta turnstiles/i.test(name)
}

/** Ratings, prices, model numbers and fragment phrases from LLM name extraction. */
function isJunkAiName(name: string): boolean {
  const t = name.trim()
  if (t.length < 3 || t.length > 70) return true
  if (/^[,.'"\s]/.test(t)) return true
  if (/\$|★|⭐/.test(t)) return true
  if (/\d+\.\d+\s*\/\s*\d+/.test(t)) return true
  if (/, I can/i.test(t)) return true
  if (/lead times|add to cart/i.test(t)) return true
  if (/\b(reviews?|stars?|rating)\b/i.test(t) && !/\b(inc|llc|ltd|corp|systems|security|services|solutions|consulting|pros)\b/i.test(t)) {
    return true
  }
  if (/^(commercial|full-height|optical|typical|if lowest|if you)\b/i.test(t) && !/\b(inc|llc|systems|security|services|solutions)\b/i.test(t)) {
    return true
  }
  return false
}

/** First review-related sentence from a ChatGPT brand excerpt, markdown stripped. */
function brandQuote(excerpt: string): string {
  const clean = excerpt.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean)
  const withReview = sentences.find(s => /review/i.test(s))
  return (withReview ?? sentences[0] ?? clean).replace(/^["“]|["”]$/g, '').trim()
}

const CATEGORY_KEYS = [
  'aiVisibility',
  'jobCapture',
  'googleBusinessProfile',
  'websiteQuality',
  'reviews',
  'localVisibility',
  'onlineFootprint',
  'marketingSignals',
] as const

const DAY_MS = 24 * 60 * 60 * 1000

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function median(numbers: number[]): number {
  if (numbers.length === 0) return 0
  const sorted = [...numbers].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`
}

function pct(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

/** "2026-10-08" → "Oct 8, 2026" */
function longDate(isoDay: string): string {
  return new Date(`${isoDay}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** US numbers in any recorded format → "(770) 674-0700" */
function usPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')
  return digits.length === 10 ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : raw
}

function listPhrase(items: string[], conjunction: 'or' | 'and' = 'or'): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} ${conjunction} ${items[items.length - 1]}`
}

function seconds(ms: number): string {
  return (ms / 1000).toFixed(1)
}

/** "notAfter=Aug 31 16:12:49 2026 GMT" in a recorded certificate → "2026-08-31" */
function readCertExpiry(packDir: string, file: string | null): string | null {
  if (!file || !existsSync(join(packDir, file))) return null
  const raw = /^notAfter=(.+)$/m.exec(readFileSync(join(packDir, file), 'utf-8'))?.[1]
  const date = raw ? new Date(raw) : null
  return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : null
}

function finding<T>(value: T, source: string, fetchedAt: string, evidenceUrl?: string): Finding<T> {
  return { value, source, fetchedAt, ...(evidenceUrl ? { evidenceUrl } : {}), confidence: 'high' }
}

/** Labs and backlinks responses carry no datetime; those fall back to the pack's capture day */
function fixtureTime(json: DfsResponse, fallback: string): string {
  const raw = json?.tasks?.[0]?.result?.[0]?.datetime
  const date = raw ? new Date(raw) : null
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : fallback
}

/** Reviews in the 90 days before the fixture was captured (the parser counts back from "now"). */
function reviewsInLast90Days(parsed: ParsedReviewsResult, capturedAtIso: string): number {
  const cutoff = new Date(capturedAtIso).getTime() - 90 * DAY_MS
  return parsed.reviews.filter(r => r.timestamp && new Date(r.timestamp).getTime() >= cutoff).length
}

/** Serve the pack's recorded dns.google answers to the shared checkEmailAuth(). */
function serveRecordedDns(fixturesDir: string) {
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input))
    if (url.hostname !== 'dns.google') throw new Error(`Unexpected fetch during generation: ${url}`)
    const file = join(fixturesDir, `dns-${url.searchParams.get('name')}-${url.searchParams.get('type')}.json`)
    if (!existsSync(file)) throw new Error(`Missing recorded DNS answer: ${file}`)
    return new Response(readFileSync(file, 'utf-8'), { status: 200, headers: { 'content-type': 'application/json' } })
  }) as typeof fetch
  return () => {
    globalThis.fetch = realFetch
  }
}

function rescore(details: ScorecardScores['details']): ScorecardScores {
  for (const key of CATEGORY_KEYS) {
    const cat = details[key]
    const measured = cat.checks.filter(c => c.status !== 'n/a')
    cat.max = cat.checks.reduce((sum, c) => sum + c.max, 0)
    cat.measuredMax = measured.reduce((sum, c) => sum + c.max, 0)
    cat.score = measured.length === 0 ? null : Math.round(measured.reduce((sum, c) => sum + c.points, 0))
  }
  const earned = CATEGORY_KEYS.reduce((sum, k) => sum + (details[k].score ?? 0), 0)
  const possible = CATEGORY_KEYS.reduce((sum, k) => sum + details[k].measuredMax, 0)
  const total = possible > 0 ? Math.round((earned / possible) * 100) : 0
  const grade = total >= 85 ? 'Strong' : total >= 70 ? 'Leaking' : total >= 50 ? 'Bleeding' : 'Critical'
  return {
    aiVisibility: details.aiVisibility.score,
    jobCapture: details.jobCapture.score,
    googleBusinessProfile: details.googleBusinessProfile.score,
    websiteQuality: details.websiteQuality.score,
    reviews: details.reviews.score,
    localVisibility: details.localVisibility.score,
    onlineFootprint: details.onlineFootprint.score,
    marketingSignals: details.marketingSignals.score,
    total,
    grade,
    details,
  }
}

function setCheck(
  details: ScorecardScores['details'],
  category: string,
  name: string,
  patch: Partial<{ points: number; status: 'pass' | 'warn' | 'fail' | 'n/a' }>,
) {
  const check = details[category]?.checks.find(c => c.name === name)
  if (!check) throw new Error(`No check "${name}" in ${category}`)
  Object.assign(check, patch)
}

const SUITE = /\b(?:suite|ste\.?)\s*#?\s*([\w-]+)/i

/** treg/nap-yelp-bing.json nap_comparison → the mismatches, in plain English */
function napMismatches(cmp: { website?: NapSource; gbp?: NapSource }): string[] {
  const parts: string[] = []
  const webPhone = cmp?.website?.phone
  const gbpPhone = cmp?.gbp?.phone
  if (webPhone && gbpPhone && usPhone(webPhone) !== usPhone(gbpPhone)) {
    parts.push(`Your website lists ${usPhone(webPhone)} but your Google profile lists ${usPhone(gbpPhone)}.`)
  }
  const suite = SUITE.exec(cmp?.website?.address ?? '')
  if (suite && !SUITE.test(cmp?.gbp?.address ?? '')) {
    parts.push(`Your Google profile address leaves out Suite ${suite[1]}.`)
  }
  return parts
}

function napNote(cmp: { website?: NapSource; gbp?: NapSource }): string {
  const parts = napMismatches(cmp)
  return parts.length
    ? `${parts.join(' ')} When your name, address and phone number (NAP) don't match, Google is less sure which details are right.`
    : 'Your name, address and phone number match on your website and Google profile.'
}

function readMx(fixturesDir: string, domain: string): string[] {
  const file = join(fixturesDir, `dns-${domain}-MX.json`)
  if (!existsSync(file)) return []
  const json: { Answer?: Array<{ data: string }> } = JSON.parse(readFileSync(file, 'utf-8'))
  return (json.Answer ?? []).map(a => String(a.data).toLowerCase())
}

const MAIL_HOSTS: Array<[RegExp, string]> = [
  [/outlook\.com/, 'Microsoft 365'],
  [/google(mail)?\.com/, 'Google Workspace'],
  [/secureserver\.net/, 'GoDaddy'],
]

function mailHostName(text: string): string | null {
  return MAIL_HOSTS.find(([re]) => re.test(text))?.[1] ?? null
}

function emailAuthNote(auth: EmailAuthResult, domain: string, mx: string[]): string {
  const spfTerm = `SPF record (the DNS entry that lists which servers may send email for ${domain})`
  const dmarcTerm = 'DMARC record (the policy that tells inboxes what to do with email that fails these checks)'
  if (auth.spf && auth.dmarc) {
    return 'SPF and DMARC are both set up (the DNS records that tell inboxes your emails really come from you), so your emails are less likely to land in spam.'
  }
  const spf = auth.raw.spf[0]
  const parts: string[] = []
  if (!spf) {
    parts.push(`There is no ${spfTerm}.`)
  } else if (auth.spf) {
    parts.push('Your SPF record is set up.')
  } else {
    const listed = [...spf.matchAll(/include:(\S+)/g)].map(m => m[1])
    const host = mailHostName(mx.join(' '))
    const listedHost = mailHostName(listed.join(' '))
    parts.push(
      `Your email runs on ${host ?? 'a different provider'}, but your ${spfTerm} only lists ` +
        `${listedHost ? `${listedHost}'s servers (${listed.join(', ')})` : listed.join(', ') || 'other servers'}. ` +
        'Emails you send can be marked as spam or rejected.',
    )
  }
  parts.push(auth.dmarc ? 'A DMARC policy is set up.' : `There is ${auth.spf ? 'no' : 'also no'} ${dmarcTerm}.`)
  return parts.join(' ')
}

async function main() {
  const [prospectId, packDir] = process.argv.slice(2)
  if (!prospectId || !packDir) {
    console.error('Usage: npx tsx scripts/generate-v2-scorecard.ts <prospectId> <packDir>')
    process.exit(1)
  }
  const cfg = PROSPECTS[prospectId]
  if (!cfg) {
    console.error(`No prospect config for ${prospectId}. Add one to PROSPECTS in this script.`)
    process.exit(1)
  }

  const fixturesDir = join(packDir, 'fixtures')
  const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf-8'))
  const fixture = (file: string) => readJson(join(fixturesDir, file))
  const pack = (file: string) => readJson(join(packDir, file))

  const manifest = pack('manifest.json')
  const mobile = pack('mobile.json')
  const cro = pack('cro.json')
  const napPack = pack('treg/nap-yelp-bing.json')
  const gridPack = pack('maps-grid.json')
  const capturedAt = String(manifest.generated_at ?? '').slice(0, 10)
  const siteTime = new Date(`${capturedAt}T08:00:00Z`).toISOString()

  // Google Business Profile
  const gbpJson = fixture(cfg.gbp)
  const gbp = parseGBPResponse(gbpJson)
  const gbpTime = fixtureTime(gbpJson, siteTime)

  // Reviews
  const emptyReviews: ParsedReviewsResult = {
    totalReviews: 0, rating: null, reviews: [], reviewsLast90Days: 0, ownerReplyRate: 0, newestReview: null,
  }
  const ownReviewsJson = cfg.ownReviews ? fixture(cfg.ownReviews) : null
  const ownReviews = ownReviewsJson ? parseReviewsResponse(ownReviewsJson) : emptyReviews
  const ownReviewsTime = ownReviewsJson ? fixtureTime(ownReviewsJson, siteTime) : gbpTime
  const ownVelocity = reviewsInLast90Days(ownReviews, ownReviewsTime)

  // Maps: own rank per trade keyword + top-3 competitors
  const rankResults = cfg.rankMaps.map(file => {
    const json = fixture(file)
    const parsed = parseMapsResponse(json)
    const found = findBusinessInMaps(parsed, cfg.matchName)
    return {
      keyword: String(json.tasks[0].data.keyword),
      location: String(json.tasks[0].data.location_name ?? ''),
      rank: found?.rank ?? null,
      parsed,
      time: fixtureTime(json, siteTime),
    }
  })
  const competitorSearch = rankResults.find((_, i) => cfg.rankMaps[i] === cfg.competitorMaps)!
  const top3 = competitorSearch.parsed.items
    .filter(item => !isExcludedProspect(item.name))
    .filter(item => {
      const n = normalize(item.name)
      const target = normalize(cfg.matchName)
      return !(n.includes(target) || target.includes(n))
    })
    .slice(0, 3)

  const competitorReviewFiles = cfg.competitorReviews.map(file => {
    const json = fixture(file)
    return { json, parsed: parseReviewsResponse(json), title: String(json.tasks[0].result?.[0]?.title ?? ''), time: fixtureTime(json, siteTime) }
  })
  const competitors: CompetitorData[] = top3.map((item, idx) => {
    const reviews = competitorReviewFiles.find(r => normalize(r.title) === normalize(item.name))
    if (!reviews) throw new Error(`No reviews fixture for competitor "${item.name}"`)
    return {
      rank: idx + 1,
      placeId: item.placeId,
      name: item.name,
      rating: reviews.parsed.rating ?? item.rating,
      reviewCount: reviews.parsed.totalReviews || item.reviewCount,
      reviewVelocity90d: reviewsInLast90Days(reviews.parsed, reviews.time),
      ownerResponseRate: reviews.parsed.ownerReplyRate,
      photos: item.photos,
      hasBooking: false,
      hasChat: false,
      psiScore: null,
    }
  })

  // Organic keywords (DataForSEO Labs ranked_keywords: position = rank_group among organic results)
  const labsJson: DfsResponse<LabsItem> = fixture(cfg.labs)
  const organicKeywords = (labsJson.tasks?.[0]?.result?.[0]?.items ?? [])
    .map(item => ({
      keyword: String(item.keyword_data?.keyword ?? ''),
      rank: item.ranked_serp_element?.serp_item?.rank_group ?? null,
    }))
    .sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999))

  // AI visibility: Google AI Overview SERPs + multi-engine pack (ChatGPT, Gemini, Perplexity)
  const aiOverviews = cfg.serp.map(file => {
    const json = fixture(file)
    const parsed = parseAIOverviewFromSERP(json, cfg.domain)
    const items: SerpItem[] = json.tasks?.[0]?.result?.[0]?.items ?? []
    const present = items.some(i => i.type === 'ai_overview')
    return { ...parsed, present }
  })
  const llmPackPath = join(packDir, 'ai-visibility-llm.json')
  if (!existsSync(llmPackPath)) {
    throw new Error(`Missing ai-visibility-llm.json in ${packDir}`)
  }
  const llmPack = pack('ai-visibility-llm.json') as LlmPack
  const llmAnswers: V2AiAnswer[] = []
  for (const prompt of llmPack.prompts) {
    const kind: V2AiAnswer['kind'] = prompt.type === 'brand' ? 'brand' : 'buyer'
    for (const engine of LLM_ENGINES) {
      const result = prompt.engines[engine]
      if (!result) continue
      llmAnswers.push({
        engine: LLM_LABEL[engine],
        prompt: prompt.prompt,
        kind,
        answered: result.status_code === 20000,
        mentioned: Boolean(result.mentioned),
      })
    }
  }
  const llmBuyer = llmAnswers.filter(a => a.kind === 'buyer')
  const namedInstead = (llmPack.top_competitors_named ?? [])
    .filter(([name, answers]) => answers >= 2 && !isExcludedProspect(name) && !isJunkAiName(name))
    .map(([name, answers]) => ({ name, answers }))
  const brandChat = llmPack.prompts.find(p => p.type === 'brand')?.engines.chatgpt
  const quote =
    brandChat?.answer_excerpt
      ? { engine: 'ChatGPT', prompt: llmPack.prompts.find(p => p.type === 'brand')!.prompt, text: brandQuote(brandChat.answer_excerpt) }
      : null

  // Directories
  const directories: V2Directory[] = []
  for (const dir of cfg.directories) {
    if (dir.invalidReason || !dir.fixture) {
      directories.push({ name: dir.name, status: 'not_checked', note: dir.invalidReason ?? 'Not checked yet.' })
      continue
    }
    const json: DfsResponse<SerpItem> = fixture(dir.fixture)
    const items = (json.tasks?.[0]?.result?.[0]?.items ?? []).filter(i => i.type === 'organic')
    const listed = items.some(i =>
      String(i.domain ?? '').endsWith(dir.domain) && normalize(String(i.title ?? '')).includes(normalize(cfg.matchName)),
    )
    directories.push({
      name: dir.name,
      status: listed ? 'found' : 'not_found',
      note: listed ? `Listing found on ${dir.domain}.` : `Google search of ${dir.domain} for "${cfg.matchName}" found no listing.`,
    })
  }
  for (const dir of cfg.tregDirectories) {
    const entry = napPack[dir.key]
    if (!entry) {
      directories.push({ name: dir.name, status: 'not_checked', note: 'Not checked yet.' })
      continue
    }
    directories.push({
      name: dir.name,
      status: entry.found ? 'found' : 'not_found',
      note: entry.found ? `Listing found on ${dir.name}.` : `${dir.name} search found no listing.`,
    })
  }
  for (const name of cfg.notChecked) directories.push({ name, status: 'not_checked', note: 'Not checked yet.' })
  const foundDirectories = directories.filter(d => d.status === 'found').map(d => d.name)

  // NAP
  const napComparison = napPack.nap_comparison
  const napValue =
    cfg.nap.kind === 'compare'
      ? {
          sources: [
            { source: 'Google Business Profile', ...napComparison.gbp },
            { source: 'Website', ...napComparison.website },
          ],
          mismatches: (napComparison.mismatches as string[]).filter(m => !/absent from/i.test(m)).length,
        }
      : { sources: [], mismatches: 2 }

  // Website signals recorded by the pack's Playwright DOM probe (mobile.json / cro.json)
  const rubric = cro.rubric
  const ctaAboveFold = rubric.cta_above_fold_desktop.score === 1 || rubric.cta_above_fold_mobile.score === 1
  const hasOffer = rubric.offer.score === 1
  const formPresent = rubric.form_present.score === 1
  const homeHtml = readFileSync(join(packDir, cfg.homeHtml), 'utf-8')
  // Local Lighthouse runs: DataForSEO's could not load APT (expired certificate) and its Proceed
  // mobile run reported an outlier 127 s Total Blocking Time
  const pagespeed = pack('pagespeed.json')
  const lighthouseMobile = pagespeed.mobile_local_lighthouse_crosscheck
  const lighthouseDesktop = pagespeed.desktop_local_lighthouse_crosscheck
  const lcpMs = lighthouseMobile.metrics.lcp.value as number
  const cls = lighthouseMobile.metrics.cls.value as number
  const tbtMs = lighthouseMobile.metrics.tbt.value as number
  const certExpiry = readCertExpiry(packDir, cfg.sslCert)

  const backlinks = fixture(cfg.backlinks).tasks?.[0]?.result?.[0]

  const restoreFetch = serveRecordedDns(fixturesDir)
  const emailAuth = await checkEmailAuth(cfg.domain)
  restoreFetch()

  const mapsTime = competitorSearch.time

  const findings: ScorecardFindings = {
    tapToCall: finding(mobile.checks.tel_link_above_fold.result === 'pass', 'playwright:mobile.json', siteTime, cfg.website),
    bookingForm: finding(
      formPresent && rubric.online_booking.score === 1
        ? 'form_and_booking'
        : formPresent
          ? cfg.formOnHomepage ? 'form_only' : 'buried'
          : 'none',
      'playwright:cro.json',
      siteTime,
      cfg.website,
    ),
    chatWidget: finding(rubric.chat_or_text_widget.score === 1, 'playwright:cro.json', siteTime, cfg.website),
    clearOffer: finding(
      hasOffer && ctaAboveFold ? 'both' : hasOffer || ctaAboveFold ? 'one' : 'none',
      'playwright:cro.json',
      siteTime,
      cfg.website,
    ),
    mobilePerformance: finding(lighthouseMobile.scores.performance as number, 'lighthouse:local', lighthouseMobile.fetch_time, cfg.website),
    coreWebVitals: finding(
      { lcp: Math.round(lcpMs), inp: null, cls, passed: (lcpMs <= 2500 ? 1 : 0) + (cls <= 0.1 ? 1 : 0) },
      'lighthouse:local',
      lighthouseMobile.fetch_time,
      cfg.website,
    ),
    sslValid: finding(!mobile.blocking_issue, 'playwright:mobile.json + response headers', siteTime, cfg.website),
    mobileFriendly: finding(
      mobile.checks.viewport_meta.result === 'pass' && mobile.checks.no_horizontal_overflow.result === 'pass',
      'playwright:mobile.json',
      siteTime,
      cfg.website,
    ),
    techBasics: finding({ cms: null, brokenLinks: null }, 'not_checked', siteTime),

    gbpExists: finding(
      gbp.exists ? (gbp.isClaimed ? 'claimed' : 'unclaimed') : 'none',
      'dataforseo:my_business_info',
      gbpTime,
      gbp.cid ? `https://www.google.com/maps?cid=${gbp.cid}` : undefined,
    ),
    gbpCategories: finding({ primary: gbp.categories[0] ?? null, secondary: gbp.categories.slice(1) }, 'dataforseo:my_business_info', gbpTime),
    gbpHours: finding(gbp.hasHours, 'dataforseo:my_business_info', gbpTime),
    gbpPhotos: finding(gbp.photos, 'dataforseo:my_business_info', gbpTime),
    // my_business_info has no posts data; with no profile there can be no posts
    gbpPosts: finding(gbp.exists ? null : 'none', 'dataforseo:my_business_info', gbpTime),
    gbpDetails: finding(
      { description: gbp.description !== null, website: gbp.website !== null, services: false },
      'dataforseo:my_business_info',
      gbpTime,
    ),

    reviewCount: finding(
      { count: ownReviews.totalReviews, competitorMedian: median(competitors.map(c => c.reviewCount)) },
      'dataforseo:reviews',
      ownReviewsTime,
    ),
    starRating: finding(ownReviews.rating ?? 0, 'dataforseo:reviews', ownReviewsTime),
    reviewVelocity: finding(
      { last90Days: ownVelocity, competitorMedian: median(competitors.map(c => c.reviewVelocity90d)) },
      'dataforseo:reviews',
      ownReviewsTime,
    ),
    ownerResponseRate: finding(ownReviews.ownerReplyRate, 'dataforseo:reviews', ownReviewsTime),

    mapPackRank: finding(
      {
        keywords: rankResults.map(r => ({ keyword: r.keyword, rank: r.rank })),
        avgRank: calculateAvgMapRank(rankResults.map(r => ({ keyword: r.keyword, rank: r.rank }))),
      },
      'dataforseo:maps',
      mapsTime,
    ),
    organicRank: finding(
      {
        keywords: organicKeywords,
        hasTop10: organicKeywords.some(k => k.rank !== null && k.rank <= 10),
        hasTop20: organicKeywords.some(k => k.rank !== null && k.rank <= 20),
      },
      'dataforseo:labs_ranked_keywords',
      fixtureTime(labsJson, siteTime),
    ),
    napConsistency: finding(napValue, 'treg:nap-yelp-bing + crawl', siteTime),
    servicePages: finding(null, 'not_checked', siteTime),

    citations: finding({ found: foundDirectories, total: foundDirectories.length }, 'dataforseo:organic site: searches + treg', siteTime),
    socialAccounts: finding(null, 'not_checked', siteTime),
    schemaMarkup: finding(/application\/ld\+json/i.test(homeHtml), 'homepage HTML', siteTime, cfg.website),
    domainAuthority: finding(
      { domains: Number(backlinks?.referring_domains ?? 0), competitorMedian: null },
      'dataforseo:backlinks_summary',
      fixtureTime(fixture(cfg.backlinks), siteTime),
    ),
    aiVisibility: finding(
      {
        mentions: [
          ...aiOverviews.map(a => ({
            source: 'google_ai_overview' as const,
            query: a.query,
            mentioned: a.mentioned,
            competitors: a.businessesNamed.filter(n => !isExcludedProspect(n)),
          })),
          ...llmBuyer.map(a => {
            const engine = LLM_ENGINES.find(e => LLM_LABEL[e] === a.engine) ?? 'chatgpt'
            return {
              source: LLM_SCORE_SOURCE[engine],
              query: a.prompt,
              mentioned: a.mentioned,
              competitors: [] as string[],
            }
          }),
        ],
        totalMentions: [...aiOverviews.filter(a => a.mentioned), ...llmBuyer.filter(a => a.mentioned)].length,
      },
      'dataforseo:serp ai_overview + llm scrapers',
      siteTime,
    ),

    emailAuth: finding(emailAuth, 'dns.google (recorded)', siteTime),
    tracking: finding(null, 'not_checked', siteTime),
    paidAds: finding(null, 'not_checked', siteTime),

    competitors,
  }

  const base = scoreUltimate(findings)
  const details = base.details

  // Checks whose shared rule would score an unmeasured value as a fail
  if (findings.gbpPosts.value === null) {
    setCheck(details, 'googleBusinessProfile', 'Posts (last 30 days)', { points: 0, status: 'n/a' })
  }
  if (findings.reviewCount.value.count === 0) {
    setCheck(details, 'reviews', 'Owner response rate', { points: 0, status: 'n/a' })
  }

  const scores = rescore(details)

  // Plain-English evidence per check
  const notes: Record<string, string> = {}
  const note = (category: string, check: string, text: string) => {
    if (!details[category]?.checks.some(c => c.name === check)) throw new Error(`No check "${check}" in ${category}`)
    notes[`${category}::${check}`] = text
  }
  const capturedLabel = longDate(capturedAt)

  const overviewShown = aiOverviews.filter(a => a.present)
  note('aiVisibility', 'Google AI Overview mentions',
    `We ran ${plural(aiOverviews.length, 'Google search', 'Google searches')} buyers use (${aiOverviews.map(a => `"${a.query}"`).join(', ')}). ` +
    `Google showed an AI answer (AI Overview) on ${overviewShown.length} of them and named ${cfg.name} in ${aiOverviews.filter(a => a.mentioned).length}.`)
  const llmEngines = [...new Set(llmBuyer.map(a => a.engine))]
  const llmEach = llmEngines.length > 0 ? llmBuyer.length / llmEngines.length : 0
  note('aiVisibility', 'ChatGPT/Perplexity mentions',
    llmBuyer.length === 0
      ? 'Not checked yet.'
      : `We asked ${listPhrase(llmEngines, 'and')} ${plural(llmEach, 'buyer question')}${llmEngines.length > 1 ? ' each' : ''} ` +
        `(${plural(llmBuyer.length, 'question')} in total) and they named ${cfg.name} in ${llmBuyer.filter(a => a.mentioned).length}.`)

  note('jobCapture', 'Tap-to-call above the fold', cfg.websiteNotes.tapToCall)
  note('jobCapture', 'Quote/booking form', cfg.websiteNotes.form)
  note('jobCapture', 'Chat/text widget', cfg.websiteNotes.chat)
  note('jobCapture', 'Clear offer + CTA', cfg.websiteNotes.offer)
  note('jobCapture', 'After-hours call test', 'Not checked yet. This needs a live test call, which we only run with your OK.')
  note('jobCapture', 'Speed-to-lead form test', 'Not checked yet. This needs a test enquiry through your website, which we only send with your OK.')

  const perf = findings.mobilePerformance.value
  note('websiteQuality', 'Mobile performance score',
    perf === null
      ? 'Not checked yet.'
      : `Google's Lighthouse speed test scored your homepage ${perf} out of 100 on a phone (90 or more is good). ` +
        `The main content took ${seconds(lcpMs)} seconds to load, against Google's target of 2.5 seconds. ` +
        `On a desktop computer it scored ${lighthouseDesktop.scores.performance}.`)
  note('websiteQuality', 'Core Web Vitals',
    `Main content load time (LCP): ${seconds(lcpMs)} seconds, which ${lcpMs <= 2500 ? 'meets' : 'misses'} Google's 2.5-second target. ` +
    `Layout shifting while the page loads (CLS): ${Number(cls.toFixed(2))}, which ${cls <= 0.1 ? 'meets' : 'misses'} the 0.1 target. ` +
    'Responsiveness to taps (INP) needs data from real visitors, so it is not checked yet' +
    (tbtMs > 600 ? `; in our test the page could not respond to taps for a total of ${seconds(tbtMs)} seconds while it loaded.` : '.'))
  const sslNote = findings.sslValid.value
    ? 'Your security certificate (SSL) is valid, so browsers open your site without a warning.'
    : certExpiry && certExpiry <= capturedAt
      ? `Your website's security certificate expired on ${longDate(certExpiry)}, so browsers now show visitors a "Not secure" warning ("Your connection is not private") before they can see your site.`
      : 'Browsers show visitors a security warning before they can see your site.'
  note('websiteQuality', 'SSL valid + HTTPS redirect', sslNote)
  const viewportOk = mobile.checks.viewport_meta.result === 'pass'
  const overflowOk = mobile.checks.no_horizontal_overflow.result === 'pass'
  note('websiteQuality', 'Mobile-friendly',
    viewportOk && overflowOk
      ? 'Your homepage fits a phone screen, with no sideways scrolling.'
      : !viewportOk
        ? 'Your homepage does not tell phones to fit it to the screen, so it shows up zoomed out.'
        : 'Part of your homepage spills off a phone screen, so visitors have to scroll sideways.')
  note('websiteQuality', 'Tech basics (no broken links)', 'Not checked yet. This needs a scan of every page on your site for broken links.')

  const gbpState = findings.gbpExists.value
  note('googleBusinessProfile', 'GBP exists + claimed',
    gbpState === 'claimed' ? 'Your Google Business Profile exists and is claimed.'
      : gbpState === 'unclaimed' ? 'Your Google Business Profile exists but is unclaimed: nobody has verified ownership, so you cannot edit it, reply to reviews or post updates.'
        : 'No Google Business Profile was found for your business, so you cannot appear in Google Maps results.')
  note('googleBusinessProfile', 'Categories match trade',
    gbp.exists ? (gbp.categories.length ? `Categories: ${gbp.categories.join(', ')}.` : 'No business category is set on your profile, so Google has to guess what you do.')
      : 'No profile, so no categories.')
  note('googleBusinessProfile', 'Hours set', gbp.exists ? (gbp.hasHours ? 'Opening hours are set.' : 'No opening hours are set.') : 'No profile, so no hours.')
  note('googleBusinessProfile', 'Photos',
    gbp.exists ? `${plural(gbp.photos, 'photo')} on your profile. The top 3 nearby have ${competitors.map(c => c.photos).join(', ')}.` : 'No profile, so no photos.')
  note('googleBusinessProfile', 'Posts (last 30 days)',
    gbp.exists ? 'Not checked yet.' : 'No profile, so no posts.')
  note('googleBusinessProfile', 'Description, website, services',
    gbp.exists ? `Website link: ${gbp.website ? 'yes' : 'no'}. Description: ${gbp.description ? 'yes' : 'none'}. Services list: not checked yet.` : 'No profile, so no description or website link.')

  const countMedian = findings.reviewCount.value.competitorMedian
  note('reviews', 'Review count vs market',
    `${plural(ownReviews.totalReviews, 'Google review')}. The top 3 nearby have ${competitors.map(c => c.reviewCount).join(', ')} (middle: ${countMedian}).`)
  note('reviews', 'Star rating',
    ownReviews.rating ? `${ownReviews.rating.toFixed(1)} stars.` : 'No star rating shows, because there are no reviews yet.')
  note('reviews', 'New reviews (90 days)',
    findings.reviewVelocity.value.competitorMedian === 0
      ? `Not scored: the top 3 nearby also got 0 new reviews in the 90 days before ${capturedLabel}, so there is nothing to compare against.`
      : `${plural(ownVelocity, 'new review')} in the 90 days before ${capturedLabel}. The top 3 nearby got ${competitors.map(c => c.reviewVelocity90d).join(', ')}.`)
  note('reviews', 'Owner response rate',
    ownReviews.totalReviews === 0 ? 'No reviews to reply to yet.' : `You replied to ${pct(ownReviews.ownerReplyRate)} of your most recent reviews.`)

  const mapsWhere = cfg.mapsLocation ?? (rankResults[0]?.location ?? '').split(',').slice(0, 2).join(', ')
  const mapsRankSuffix = cfg.mapsRankNote ?? ` (searched in ${mapsWhere}).`
  const missing = rankResults.filter(r => r.rank === null)
  const ranked = rankResults.filter(r => r.rank !== null)
  note('localVisibility', 'Map pack rank (avg)',
    [
      missing.length ? `You don't appear in the top 20 Google Maps results for ${listPhrase(missing.map(r => `"${r.keyword}"`))}` : '',
      ...ranked.map(r => `You're #${r.rank} on Google Maps for "${r.keyword}"`),
    ].filter(Boolean).join('. ') + mapsRankSuffix)
  const bestOrganic = organicKeywords.find(k => k.rank !== null)
  note('localVisibility', 'Organic rank',
    organicKeywords.length === 0
      ? 'Google does not show your site for any tracked searches yet.'
      : `Google shows your site for ${plural(organicKeywords.length, 'search', 'searches')}. Your best spot is #${bestOrganic?.rank} for "${bestOrganic?.keyword}"` +
        `${bestOrganic && bestOrganic.rank !== null && bestOrganic.rank > 10 ? ', which is on page 2' : ''}.`)
  note('localVisibility', 'NAP consistency', cfg.nap.kind === 'compare' ? napNote(napComparison) : cfg.nap.note)
  note('localVisibility', 'Service + city pages', 'Not checked yet.')

  const checkedDirectories = directories.filter(d => d.status !== 'not_checked')
  note('onlineFootprint', 'Directory citations',
    `Listed on ${foundDirectories.length} of the ${checkedDirectories.length} directories we checked (${checkedDirectories.map(d => d.name).join(', ')}).`)
  note('onlineFootprint', 'Social accounts', 'Not checked yet.')
  note('onlineFootprint', 'Schema markup',
    findings.schemaMarkup.value
      ? 'Your homepage has structured data (schema markup: hidden code that tells Google your business name, address and type).'
      : 'Your homepage has no structured data (schema markup: hidden code that tells Google your business name, address and type).')
  note('onlineFootprint', 'Domain authority',
    `${plural(findings.domainAuthority.value.domains, 'website')} link to yours. Not scored yet: we have not measured your competitors' links to compare.`)

  note('marketingSignals', 'Email auth (SPF + DMARC)', emailAuthNote(emailAuth, cfg.domain, readMx(fixturesDir, cfg.domain)))
  note('marketingSignals', 'Tracking (GA4/GTM/pixel)', 'Not checked yet.')
  note('marketingSignals', 'Paid ads presence', 'Not checked yet.')

  const aiAnswers: V2AiAnswer[] = [
    ...aiOverviews.map(a => ({
      engine: 'Google AI Overview',
      prompt: a.query,
      kind: 'buyer' as const,
      answered: a.present,
      mentioned: a.mentioned,
    })),
    ...llmAnswers,
  ]

  const mapsGrid: V2MapsGridKeyword[] = Object.entries(gridPack.summary as Record<string, GridKeywordSummary>).map(([keyword, s]) => {
    const leaders = Object.entries(s.top1_counts ?? {})
      .filter(([name]) => !isExcludedProspect(name))
      .sort((a, b) => b[1] - a[1])
    return {
      keyword,
      points: s.points,
      foundPoints: s.found_points,
      leader: leaders[0]?.[0] ?? null,
      leaderPoints: leaders[0]?.[1] ?? 0,
      grid: s.grid,
    }
  })

  const llmFindingBuyer = aiAnswers.filter(a => a.kind === 'buyer' && a.engine !== 'Google AI Overview')
  const llmFindingEngines = [...new Set(llmFindingBuyer.map(a => a.engine))]
  const topFindingText: Record<TopFindingKey, () => string | null> = {
    ssl: () => (findings.sslValid.value ? null : sslNote),
    gbp: () => (gbpState === 'claimed' ? null : notes['googleBusinessProfile::GBP exists + claimed']),
    ai: () => {
      if (llmFindingBuyer.length === 0) return null
      const each = llmFindingEngines.length > 1 ? ' each' : ''
      return `When we asked ${listPhrase(llmFindingEngines, 'and')} ${plural(llmFindingBuyer.length / llmFindingEngines.length, 'buyer question')}${each}, ` +
        `${llmFindingEngines.length > 1 ? 'they' : 'it'} named you in ${llmFindingBuyer.filter(a => a.mentioned).length} of ${plural(llmFindingBuyer.length, 'answer')}.`
    },
    grid: () => {
      if (mapsGrid.length === 0 || mapsGrid.some(k => k.foundPoints > 0)) return null
      const { points, leader, leaderPoints } = mapsGrid[0]
      const sweep = mapsGrid.length === 1 && leader && leaderPoints === points ? ` ${leader} was #1 at all ${points}.` : ''
      return `On Google Maps, you weren't in the top 20 at any of the ${points} spots we checked for ${listPhrase(mapsGrid.map(k => `"${k.keyword}"`))}.${sweep}`
    },
    nap: () => (cfg.nap.kind === 'compare' ? napMismatches(napComparison).join(' ') || null : null),
    contact: () => cfg.websiteNotes.contact,
  }
  const topFindings = cfg.topFindings.map(key => topFindingText[key]()).filter((text): text is string => Boolean(text))

  const result: UltimateScorecardResult = {
    findings,
    scores,
    primaryLeak: cfg.verdict,
    competitors,
    rubricVersion: 'v2-phase1-rebalanced',
  }

  const record: V2ScorecardRecord = {
    schemaVersion: 2,
    prospectId,
    business: {
      name: cfg.name,
      website: cfg.website,
      websiteLabel: cfg.websiteLabel,
      market: cfg.market,
      trade: cfg.trade,
      buyerQuestion: cfg.buyerQuestion,
    },
    capturedAt,
    generatedAt: new Date().toISOString(),
    verdict: cfg.verdict,
    topFindings,
    result,
    checkNotes: notes,
    ai: { answers: aiAnswers, namedInstead, quote },
    competitorSearch: { keyword: competitorSearch.keyword, location: mapsWhere },
    directories,
    mapsGrid: {
      center: cfg.gridCenter,
      spacingMiles: Number(/~\s*([\d.]+)\s*mi/.exec(String(gridPack.method ?? ''))?.[1]) || null,
      keywords: mapsGrid,
    },
  }

  const dataDir = join(process.cwd(), 'lib', 'scorecard', 'v2-data')
  writeFileSync(join(dataDir, `${prospectId}.json`), JSON.stringify(record, null, 2) + '\n', 'utf-8')
  writeRegistry(dataDir)

  console.log(`✓ ${cfg.name} (${prospectId})`)
  for (const key of CATEGORY_KEYS) {
    const d = scores.details[key]
    console.log(`  ${key.padEnd(22)} ${d.score === null ? 'not checked' : `${d.score}/${d.measuredMax}`} (max ${d.max})`)
    for (const c of d.checks) console.log(`      ${c.status.padEnd(4)} ${`${c.points}/${c.max}`.padEnd(5)} ${c.name}`)
  }
  const earned = CATEGORY_KEYS.map(k => scores.details[k].score ?? 0)
  const possible = CATEGORY_KEYS.map(k => scores.details[k].measuredMax)
  const sumE = earned.reduce((a, b) => a + b, 0)
  const sumP = possible.reduce((a, b) => a + b, 0)
  console.log(`  total = (${earned.join('+')}) / (${possible.join('+')}) = ${sumE}/${sumP} = ${((sumE / sumP) * 100).toFixed(2)} → ${scores.total} (${scores.grade})`)
}

function writeRegistry(dataDir: string) {
  const ids = readdirSync(dataDir)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace(/\.json$/, ''))
    .sort()
  const ident = (id: string) => `record_${id.replace(/-/g, '_')}`
  const lines = [
    '// Generated by scripts/generate-v2-scorecard.ts. Do not edit by hand.',
    "import type { V2ScorecardRecord } from '../v2-data-loader'",
    ...ids.map(id => `import ${ident(id)} from './${id}.json'`),
    '',
    'export const V2_SCORECARDS: Record<string, V2ScorecardRecord> = {',
    ...ids.map(id => `  '${id}': ${ident(id)} as unknown as V2ScorecardRecord,`),
    '}',
    '',
  ]
  writeFileSync(join(dataDir, 'index.ts'), lines.join('\n'), 'utf-8')
}

main().catch(err => {
  console.error('Failed to generate v2 scorecard:', err)
  process.exit(1)
})
