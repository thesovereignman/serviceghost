import type { CheckObservation, CollectedPage } from './types'

/**
 * P13: the trades a heading must name for the site to be eligible, with
 * plurals and the everyday forms owners use ("Roofers", "Electricians", "AC
 * Repair", "Heating & Cooling"). Matched on h1-h3 headings only, which are
 * short, so the alternation stays cheap. A site that names none goes to
 * review; an operator can set eligibility and re-score it in /portal.
 */
const TRADES = [
  // Plumbing and drains
  'plumb(?:ing|ers?)', 'drain (?:cleaning|repairs?|services?)', 'sewer(?: lines?| repairs?| services?)?', 'septic(?: services?| tanks?)?', 'water heaters?', 'water treatment', 'water softeners?', 'leak detection', 'repiping',
  // Roofing and exterior
  'roof(?:ing|ers?)', 'roof (?:repairs?|replacements?|installations?|inspections?)', 'gutters?', 'siding', 'windows? (?:replacements?|installations?)', 'insulation', 'solar(?: panels?| installations?| installers?)?',
  // HVAC
  'hvac', 'heating', 'cooling', 'air[ -]conditioning', 'a/?c (?:repairs?|installations?|services?|replacements?|units?|tune-?ups?)', 'furnaces?', 'heat pumps?', 'boilers?', 'duct(?:work| cleaning)', 'mini[ -]splits?',
  // Electrical
  'electric(?:al|ians?)', 'electrical contractors?', 'generators?', 'ev chargers?', 'panel upgrades?', 'wiring',
  // Building, remodeling and repair
  'contractors?', 'construction', 'builders?', 'remodel(?:ing|ers?|s)?', 'renovations?', 'handym[ae]n', 'carpent(?:ry|ers?)', 'drywall', 'floor(?:ing|s)', 'tile', 'cabinets?', 'countertops?',
  'concrete', 'masonry', 'paving', 'asphalt', 'decks?', 'fenc(?:ing|es)', 'foundation repairs?', 'waterproofing', 'garage doors?', 'paint(?:ing|ers?)', 'restoration', 'water damage', 'mold (?:remediation|removal)',
  // Outdoor
  'landscap(?:ing|ers?)', 'lawn (?:care|services?|mowing)', 'tree (?:services?|removal|trimming|care)', 'arborists?', 'irrigation', 'sprinklers?', 'pool (?:services?|cleaning|repairs?|builders?)',
  // Cleaning, pests, moving
  'clean(?:ing|ers)', 'maid services?', 'janitorial', 'carpets?', 'pest control', 'exterminat(?:ion|ors?)', 'termites?', 'mov(?:ing|ers)', 'junk removal', 'hauling',
  'locksmiths?', 'pressure washing', 'power washing', 'window (?:washing|cleaning)', 'appliance repairs?', 'home inspections?', 'home inspectors?',
  // Other local services already supported
  'auto (?:repairs?|body|services?)', 'car repairs?', 'mechanics?', 'detailing', 'towing', 'salons?', 'barbers?(?:hops?)?', 'dent(?:al|ists?)', 'veterinar(?:y|ians?)',
  'accounting', 'bookkeeping', 'photograph(?:y|ers?)', 'catering', 'chiropract(?:ic|ors?)',
]
const SERVICE_WORDS = new RegExp(`\\b(?:${TRADES.join('|')})\\b`, 'i')
/** The collector's limitation for a site whose headings name no supported trade. */
export const ELIGIBILITY_UNKNOWN_LIMITATION = 'A supported local-service offering was not established in the collected headings; this business needs review.'

/** True when a heading names a supported local-service trade (P13). */
export function namesSupportedTrade(heading: string): boolean {
  return SERVICE_WORDS.test(heading)
}
const PARKED = /\b(?:this domain (?:is )?for sale|buy this domain|domain parked|parked domain|sedoparking|hugedomains\.com|afternic\.com)\b/i
const MAX_TEXT = 50_000

function decodeEntities(input: string): string {
  const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
  return input.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity: string) => {
    if (!entity.startsWith('#')) return named[entity.toLowerCase()] ?? whole
    const value = entity[1]?.toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10)
    return value > 0 && value <= 0x10ffff && !(value >= 0xd800 && value <= 0xdfff) ? String.fromCodePoint(value) : ' '
  })
}

/** Deliberately conservative static extraction. This is not a browser visibility test. */
export function htmlToText(html: string): string {
  return decodeEntities(html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<([a-z][a-z0-9]*)\b[^>]*(?:\shidden(?=\s|=|\/?>)|aria-hidden\s*=\s*["']true["']|style\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden)[^"']*["'])[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' '))
    .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
}

function attribute(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  return match ? decodeEntities(match[1] ?? match[2] ?? match[3] ?? '').trim() : null
}

function excerpt(text: string, start: number, length: number): string {
  return text.slice(Math.max(0, start - 35), Math.min(text.length, start + length + 65)).trim()
}

export function isContactLink(link: { href: string; text: string }): boolean {
  if (/^tel:\+?[\d().\s-]{7,25}$/i.test(link.href)) return true
  if (/^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+(?:\?[^\r\n]*)?$/i.test(link.href)) return true
  return /^https?:/i.test(link.href) && /\b(?:contact|book|booking|quote|estimate|schedule|appointment|enquiry|inquiry|request)\b/i.test(`${new URL(link.href).pathname.replace(/[-_/]/g, ' ')} ${link.text}`)
}

export function extractPageEvidence(input: {
  requestedUrl: string; url: string; status: number; html: string; collectedAt: string; index: number
}): { page: CollectedPage; observations: CheckObservation[]; parked: boolean; offeringFound: boolean } {
  const fullText = htmlToText(input.html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, ' '))
  const text = fullText.slice(0, MAX_TEXT)
  const cleanMarkup = input.html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
  const titleMatch = input.html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
  const links: CollectedPage['links'] = []
  for (const match of cleanMarkup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    if (links.length >= 100) break
    const href = attribute(match[1], 'href')
    if (!href || href.length > 2048 || /[\r\n\u0000]/.test(href)) continue
    try {
      const resolved = new URL(href, input.url)
      if (!['http:', 'https:', 'tel:', 'mailto:'].includes(resolved.protocol)) continue
      if (resolved.username || resolved.password) continue
      links.push({ href: resolved.href, text: htmlToText(match[2]).slice(0, 200) })
    } catch { /* Unusable markup is not evidence of a working contact path. */ }
  }
  const page: CollectedPage = {
    requestedUrl: input.requestedUrl, url: input.url, status: input.status,
    collectedAt: input.collectedAt, text, title: titleMatch ? htmlToText(titleMatch[1]).slice(0, 250) : null,
    links, truncated: fullText.length > MAX_TEXT,
  }
  const declaredNames = new Set<string>()
  for (const block of input.html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed: unknown = JSON.parse(block[1])
      const roots = Array.isArray(parsed) ? parsed : [parsed]
      const nodes = roots.flatMap((root) => root && typeof root === 'object' && '@graph' in root && Array.isArray(root['@graph']) ? root['@graph'] : [root]).slice(0, 30)
      for (const node of nodes) {
        if (!node || typeof node !== 'object' || typeof node.name !== 'string') continue
        const types: unknown[] = Array.isArray(node['@type']) ? node['@type'] : [node['@type']]
        if (!types.some((type) => typeof type === 'string' && /(?:Organization|LocalBusiness|Plumber|Electrician|RoofingContractor|HVACBusiness|HomeAndConstructionBusiness|ProfessionalService|Dentist|AutoRepair|BeautySalon)$/.test(type))) continue
        const name = node.name.trim()
        if (name.length >= 3 && name.length <= 160 && text.includes(name)) declaredNames.add(name)
      }
    } catch { /* Invalid public structured data is an unknown, not a failed business. */ }
  }
  page.declaredBusinessNames = [...declaredNames]
  const observations: CheckObservation[] = []
  const add = (checkId: CheckObservation['checkId'], snippet: string, limitations: string[] = []) => {
    if (!snippet || !text.includes(snippet) || page.truncated || input.status !== 200) return
    observations.push({
      id: `page-${input.index}-${checkId}`, checkId, result: 'pass', sourceUrl: input.url, snippet,
      basis: 'html', limitations: ['Observed in the returned HTML; browser visibility has not been verified.', ...limitations],
    })
  }
  // Match a stated service in a heading, rather than infer the business from metadata or scripts.
  let offeringFound = false
  for (const heading of cleanMarkup.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi)) {
    const headingText = htmlToText(heading[2])
    if (headingText.length <= 250 && namesSupportedTrade(headingText) && text.includes(headingText)) {
      offeringFound = true
      add('offering', headingText)
      break
    }
  }
  // A properly named location is affirmative evidence. Unmatched wording remains unknown.
  const location = text.match(/\b(?:[Ss]erving|[Ww]e serve|[Ss]ervice areas?\s*:|[Bb]ased in|[Ll]ocated in)\s+([A-Z][A-Za-z.'-]+(?:[, ]+[A-Z][A-Za-z.'-]+){0,4})/)
  if (location?.index !== undefined && !/^(?:You|Your|Our|The|Customers|Clients|Homeowners|All|Every|Local|Contact|Service)\b/.test(location[1])) {
    add('service_area', excerpt(text, location.index, location[0].length))
  }
  if (input.index === 0) {
    const contact = links.find((link) => isContactLink(link) && link.text.length > 0 && text.includes(link.text))
    if (contact) add('contact_action', contact.text, ['Link presence does not verify phone answering, email delivery, form submission, or follow-up.'])
  }
  for (const quote of cleanMarkup.matchAll(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi)) {
    const citation = quote[1].match(/<cite\b[^>]*>([\s\S]*?)<\/cite>/i)
    const attribution = citation ? htmlToText(citation[1]) : ''
    const quoteText = htmlToText(quote[1])
    if (attribution.length >= 5 && attribution.length <= 100 && /[a-z]/i.test(attribution) && !/^(?:anonymous|a customer|happy customer|satisfied customer|local customer)$/i.test(attribution) && quoteText.length <= 600) {
      add('proof', quoteText, ['This is a statement published by the business, not independently verified customer proof.'])
      break
    }
  }
  return { page, observations, parked: PARKED.test(text) || PARKED.test(page.title ?? ''), offeringFound }
}
