import { notFound } from 'next/navigation'
import { MarketPageContent } from '@/components/daylight/content/market-page'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import {
  breadcrumbSchema,
  faqPageSchema,
  FLAGSHIP_OFFERS,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'
import { getMarket, MARKETS, marketFaqs, type Market } from '@/lib/seo/pseo/markets'
import { getTrade, type Trade } from '@/lib/seo/pseo/trades'

export const dynamicParams = false

type Params = { metro: string }

export function generateStaticParams(): Params[] {
  return MARKETS.map((m) => ({ metro: m.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { metro: slug } = await params
  const market = getMarket(slug)
  if (!market) return {}
  return pageMetadata({
    title: `Missed-call coverage in ${market.name}, ${market.stateCode}`,
    description: `Missed-call and after-hours coverage for home-service contractors in ${market.region}. Start with a free Job Leak Scorecard.`,
    path: `/markets/${market.slug}`,
    noIndex: true,
    noIndexFollow: true,
  })
}

function priorityTrades(market: Market): Trade[] {
  return market.priorityTradeSlugs
    .map((slug) => getTrade(slug))
    .filter((t): t is Trade => Boolean(t))
}

export default async function MarketPage({ params }: { params: Promise<Params> }) {
  const { metro: slug } = await params
  const market = getMarket(slug)
  if (!market) notFound()

  const trades = priorityTrades(market)
  const faqs = marketFaqs(market)
  const path = `/markets/${market.slug}`
  const areaServed = [market.name, ...market.hotspots.slice(0, 4)]

  const jsonLd = graphSchema(
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Markets', path: '/markets' },
      { name: `${market.name}, ${market.stateCode}`, path },
    ]),
    serviceSchema({
      name: `Ghost System: ${market.name}`,
      description: `Done-for-you job capture for money trades in ${market.region}: a website you own plus missed and after-hours calls answered, written up, and sent to you.`,
      url: path,
      offers: FLAGSHIP_OFFERS,
      areaServed,
    }),
    faqPageSchema(faqs)
  )

  return (
    <>
      <JsonLd data={jsonLd} />
      <MarketPageContent market={market} trades={trades} faqs={faqs} />
    </>
  )
}
