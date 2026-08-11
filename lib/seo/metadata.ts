import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/seo/site'

type PageMetaInput = {
  title: string
  description: string
  path: string
  /** Override OG type; default website */
  ogType?: 'website' | 'article'
  noIndex?: boolean
}

/** Per-page metadata with canonical + Open Graph + Twitter. */
export function pageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  noIndex = false,
}: PageMetaInput): Metadata {
  const url = absoluteUrl(path)
  const fullTitle = title.includes(SITE_NAME) ? title : undefined

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      locale: 'en_US',
      url,
      title: fullTitle ?? `${title} — ${SITE_NAME}`,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle ?? `${title} — ${SITE_NAME}`,
      description,
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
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
