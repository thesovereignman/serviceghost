import { campaignCron } from '@/lib/analytics/campaign-cron'
import { syncGrowthOsBookings } from '@/lib/analytics/booking/sync'
export const maxDuration = 120
export const dynamic = 'force-dynamic'
export function GET(request: Request) {
  return campaignCron(request, 'bookings', syncGrowthOsBookings)
}
