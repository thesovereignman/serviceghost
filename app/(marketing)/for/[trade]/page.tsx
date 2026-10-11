import { notFound } from 'next/navigation'
import { TradeTemplateContent } from '@/components/daylight/trade-template'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  breadcrumbSchema,
  faqPageSchema,
  FLAGSHIP_OFFERS,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'
import { getTrade, TRADES } from '@/lib/seo/pseo/trades'

export const dynamicParams = false

type Params = { trade: string }

export function generateStaticParams(): Params[] {
  return TRADES.map((t) => ({ trade: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { trade: slug } = await params
  const trade = getTrade(slug)
  if (!trade) return {}
  const title = trade.seoTitle ?? `${trade.name} Answering Service + Website | Service Ghost`
  const description = (trade.metaDescription ?? '').replace(
    /book the job/gi,
    'write it up and send it to you'
  )
  return pageMetadata({
    title,
    description:
      description ||
      `Stop missed after-hours calls for ${trade.headlineNoun}. Ghost System installs a website you own plus phone coverage — free Job Leak Scorecard to start.`,
    path: `/for/${trade.slug}`,
    absolute: true,
  })
}

export default async function TradePage({ params }: { params: Promise<Params> }) {
  const { trade: slug } = await params
  const trade = getTrade(slug)
  if (!trade) notFound()

  const path = `/for/${trade.slug}`
  const jsonLd = graphSchema(
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Trades', path: '/for' },
      { name: trade.name, path },
    ]),
    serviceSchema({
      name: `Ghost System for ${trade.name}`,
      serviceType: `${trade.name} answering service and contractor website`,
      description: `Done-for-you job capture for ${trade.headlineNoun}: a website you own plus missed-call and after-hours answering that writes the job up and sends it to you.`,
      url: path,
      offers: FLAGSHIP_OFFERS,
      areaServed: ['United States'],
    }),
    faqPageSchema(
      trade.faqs.map((faq) => ({
        ...faq,
        answer: faq.answer.replace(/book the job/gi, 'write it up and send it to you'),
      }))
    )
  )

  return (
    <>
      <JsonLd data={jsonLd} />
      <TradeTemplateContent trade={trade} />
    </>
  )
}
