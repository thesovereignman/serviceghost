import { pageMetadata } from '@/lib/seo/metadata'
import { TRADES } from '@/lib/marketing/trades'
import { TradePageView } from '@/components/marketing/trade-page'

const trade = TRADES.electrical

export const metadata = pageMetadata({
  title: trade.title,
  description: trade.description,
  path: trade.href,
})

export default function ElectricalPage() {
  return <TradePageView trade={trade} />
}
