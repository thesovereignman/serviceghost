import { SourcingForm } from '@/components/sourcing/SourcingForm'

// Server action invoked from this route hits Apify which can be slow.
// Give it 60s — Vercel's default of 10s on Hobby would kill a slow start.
export const maxDuration = 60

export default function SourcingPage() {
  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">New Scrape</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Enter a niche and city to find local businesses. Results will be qualified
          automatically once Apify finishes.
        </p>
      </div>

      <div className="border rounded-lg p-6">
        <SourcingForm />
      </div>

      <div className="text-xs text-muted-foreground space-y-1">
        <p>
          <strong>How it works:</strong> Apify scrapes Google Maps for your niche + city.
          A webhook fires when complete, triggering qualification scoring. Check{' '}
          <a href="/dashboard/jobs" className="underline hover:text-foreground">
            Jobs
          </a>{' '}
          to track status.
        </p>
      </div>
    </div>
  )
}
