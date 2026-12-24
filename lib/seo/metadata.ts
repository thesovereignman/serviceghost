import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/seo/site'

/** File-based OG routes from app/opengraph-image.tsx + app/twitter-image.tsx */
export const OG_IMAGE_PATH = '/opengraph-image'
export const TWITTER_IMAGE_PATH = '/twitter-image'

export const defaultOgImages = [
  {
    url: absoluteUrl(OG_IMAGE_PATH),
    width: 1200,
    height: 630,
    alt: 'Service Ghost has been acquired by CompanyArc',
    type: 'image/png',
  },
] as const

type PageMetaInput = {
  title: string
  description: string
  path: string
  /** Override OG type; default website */
  ogType?: 'website' | 'article'
  noIndex?: boolean
  /** When noIndex, allow following links (markets use true). Default false. */
  noIndexFollow?: boolean
  /** Skip the layout title template (SEO-map titles already include the brand). */
  absolute?: boolean
}

/**
 * Per-page metadata with canonical + Open Graph + Twitter.
 * Always includes OG/Twitter images. Setting openGraph without images
 * would otherwise wipe Next.js file-convention og:image injection.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  noIndex = false,
  noIndexFollow = false,
  absolute = false,
}: PageMetaInput): Metadata {
  const url = absoluteUrl(path)
  const fullTitle = title.includes(SITE_NAME) ? title : undefined
  const resolvedTitle = fullTitle ?? `${title} | ${SITE_NAME}`

  return {
    title: absolute ? { absolute: title } : title,
    description,
    ...(path === '/' ? {} : { alternates: { canonical: url } }),
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      locale: 'en_US',
      url,
      title: resolvedTitle,
      description,
      images: [...defaultOgImages],
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description,
      images: [absoluteUrl(TWITTER_IMAGE_PATH)],
    },
    robots: noIndex ? { index: false, follow: noIndexFollow } : undefined,
  }
}

export function noIndexMetadata(title: string, description?: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
  }
}

export { SITE_NAME, SITE_URL, absoluteUrl }
