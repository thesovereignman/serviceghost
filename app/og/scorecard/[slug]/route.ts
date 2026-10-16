import { SCORECARD_OG_IMAGES } from '@/lib/og/scorecard-images'

// Share preview images for scorecards: /og/scorecard/<slug>.png (1200x630 PNG).
// .png paths skip proxy.ts (matcher excludes static extensions), so this is public.
export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params
  const key = slug.endsWith('.png') ? slug.slice(0, -4) : null
  const b64 = key ? SCORECARD_OG_IMAGES[key] : undefined
  if (!b64) return new Response(null, { status: 404 })

  const body = Buffer.from(b64, 'base64')
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(body.length),
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      'X-Robots-Tag': 'noindex',
    },
  })
}
