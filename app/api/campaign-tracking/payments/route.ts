import { campaignCron } from '@/lib/analytics/campaign-cron'
import { syncStripeRevenue } from '@/lib/analytics/stripe-revenue'
export const maxDuration = 120
export const dynamic = 'force-dynamic'
export function GET(request: Request) {
  return campaignCron(request, 'payments', syncStripeRevenue)
}
