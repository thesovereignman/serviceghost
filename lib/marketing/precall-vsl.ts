/** Pre–Launch Call letter. Sequence page — not the paid-traffic `/vsl`. */

export const PRECALL_PATH = '/before-the-call'
export const PRECALL_PUBLIC_URL = 'https://serviceghost.ai/before-the-call'
export const PRECALL_SHORT_URL = 'https://serviceghost.ai/watch'

/** Unlisted YouTube / Vimeo / direct mp4. Empty = placeholder until Jason films. */
export const PRECALL_VSL_URL = process.env.NEXT_PUBLIC_PRECALL_VSL_URL?.trim() ?? ''

export type PrecallEmbed =
  | { kind: 'youtube'; id: string }
  | { kind: 'vimeo'; id: string }
  | { kind: 'file'; src: string }
  | { kind: 'none' }

export function parsePrecallEmbed(url = PRECALL_VSL_URL): PrecallEmbed {
  if (!url) return { kind: 'none' }
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')

    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0]
      return id ? { kind: 'youtube', id } : { kind: 'none' }
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop()
      if (id && id !== 'embed' && id !== 'watch') return { kind: 'youtube', id }
      return { kind: 'none' }
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.split('/').filter(Boolean).pop()
      return id ? { kind: 'vimeo', id } : { kind: 'none' }
    }
    if (/\.(mp4|webm|m4v)(\?|$)/i.test(u.pathname)) {
      return { kind: 'file', src: url }
    }
  } catch {
    return { kind: 'none' }
  }
  return { kind: 'none' }
}
