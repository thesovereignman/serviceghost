import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { SCORECARD_SLUG_BY_PROSPECT_ID, scorecardHtmlPathForSlug, scorecardSlugUrl } from '@/lib/scorecard-slugs'
import { STATIC_V3_PAGES } from '@/lib/scorecard/static-v3-pages'
import { renderStaticScorecardSlug } from '@/lib/scorecard/static-v3-html'
import { publicBusinessOrigin } from './confirmed-grow-config'
import type { GrowPreviewPublication } from './grow-preview-publications'

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/
const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex')

async function readTeaserArtifact(path: string): Promise<string> {
  const match = /^content\/scorecard-v3\/([a-z0-9-]+)-teaser\.html$/.exec(path)
  if (!match) throw new Error('Invalid reviewed teaser path')
  // next.config explicitly includes only *-teaser.html for the drain function.
  return readFile(join(/* turbopackIgnore: true */ process.cwd(), 'content', 'scorecard-v3', match[1] + '-teaser.html'), 'utf8')
}

function exposesFullReport(html: string) {
  if (/\/api\/scorecard\/unlock|\b[a-z0-9-]+-full-report\b|href=["'][^"']*-full\.html/i.test(html)) return true
  const lower = html.toLowerCase()
  return Object.entries(STATIC_V3_PAGES).some(([id, file]) =>
    (file.endsWith('-full.html') || SCORECARD_SLUG_BY_PROSPECT_ID[id]?.kind === 'full') && lower.includes(id))
}

// The retired shared Payment Link can send a buyer to a different business's report.
const sharedCheckoutSha256 = 'a8d5e6d1f3c9a7aa7c8b138d5512b8d319cb227a85ce98e3706b17340802a032'
const sharedCheckoutFoldedSha256 = 'adf0bb9bed1c0a011c3d5857cf5aa167c4ec88176bb29b3d86c04e0d82df5a80'

async function hasApprovedCheckout(raw: string, path: string, approved?: string): Promise<boolean> {
  const checkoutHosts = raw.match(/(?:buy|checkout)\.stripe\.com/gi) ?? []
  if (!approved) return checkoutHosts.length === 0
  if (!/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]{8,}$/.test(approved)) return false
  if (hash(approved) === sharedCheckoutSha256 || hash(approved.toLowerCase()) === sharedCheckoutFoldedSha256) return false
  const links = [...raw.matchAll(/https:\/\/(?:buy|checkout)\.stripe\.com\/[^\s"'<>]+/gi)].map(match => match[0])
  if (!links.length || links.length !== checkoutHosts.length || links.some(link => link !== approved)) return false
  // Never reuse a Payment Link already embedded in another registered teaser.
  const otherTeasers = new Set(Object.values(STATIC_V3_PAGES).filter(file => file.endsWith('-teaser.html') && file !== path))
  for (const file of otherTeasers) {
    if ((await readTeaserArtifact(file)).toLowerCase().includes(approved.toLowerCase())) return false
  }
  return true
}

async function matchesPublishedBytes(response: Response, expected: string) {
  if (response.status !== 200 || !response.headers.get('content-type')?.toLowerCase().startsWith('text/html') ||
      !response.headers.get('x-robots-tag')?.toLowerCase().includes('noindex') || !response.body) return false
  const limit = Buffer.byteLength(expected)
  const digest = createHash('sha256')
  const reader = response.body.getReader()
  let size = 0
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      size += chunk.value.byteLength
      if (size > limit) {
        await reader.cancel()
        return false
      }
      digest.update(chunk.value)
    }
  } finally {
    reader.releaseLock()
  }
  return size === limit && digest.digest('hex') === hash(expected)
}

/** Only a reviewed teaser associated with this exact business and published at the canonical origin qualifies. */
export async function verifiedGrowPreview(websiteUrl: string, proof: GrowPreviewPublication): Promise<string | null> {
  if (!uuid.test(proof.teaserId) || !/^[a-f0-9]{64}$/.test(proof.artifactSha256) ||
      !Number.isInteger(proof.score) || proof.score < 0 || proof.score > 100 || !proof.title.trim() ||
      /[<>]/.test(proof.title) || publicBusinessOrigin(websiteUrl) !== 'https://' + proof.businessHost) return null
  const entry = SCORECARD_SLUG_BY_PROSPECT_ID[proof.teaserId]
  if (!entry || entry.kind !== 'teaser' || !/^[a-z0-9-]+-score$/.test(entry.slug)) return null
  const path = scorecardHtmlPathForSlug(entry)
  if (!path || !/^content\/scorecard-v3\/[a-z0-9-]+-teaser\.html$/.test(path)) return null
  const raw = await readTeaserArtifact(path)
  const score = proof.score + '/100'
  const marker = `<meta name="sg-grow-preview" content="${proof.businessHost}|${proof.teaserId}|${score}">`
  const title = proof.title.replaceAll('&', '&amp;')
  const visibleText = raw.replace(/<head\b[^>]*>[\s\S]*?<\/head>|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
  if (hash(raw) !== proof.artifactSha256 || !raw.includes(marker) || !raw.includes(`<title>${title}</title>`) ||
      !new RegExp(`(?:^|\\D)${score}(?!\\d)`).test(visibleText) || exposesFullReport(raw)) return null
  if (!(await hasApprovedCheckout(raw, path, proof.approvedCheckoutUrl))) return null

  const url = scorecardSlugUrl(entry.slug)
  const expected = renderStaticScorecardSlug(raw, path, entry)
  const response = await fetch(url, {
    redirect: 'error', cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000),
    headers: { Accept: 'text/html' },
  })
  return await matchesPublishedBytes(response, expected) ? url : null
}
