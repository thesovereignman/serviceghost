'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { startSourcingAction, type SourcingActionResult } from '@/app/(dashboard)/dashboard/sourcing/actions'
import { Loader2, CheckCircle, XCircle } from 'lucide-react'

export function SourcingForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [result, setResult] = useState<SourcingActionResult | null>(null)

  const [niche, setNiche] = useState('')
  const [city, setCity] = useState('')
  const [maxResults, setMaxResults] = useState('50')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setResult(null)

    startTransition(async () => {
      try {
        const res = await startSourcingAction({
          niche: niche.trim(),
          city: city.trim(),
          maxResults: Number(maxResults),
        })
        setResult(res)
        if (res.success) {
          // Send the operator straight to /jobs so they SEE the in-flight
          // job instead of staring at a static success toast. The router
          // push is non-blocking — the success card flashes briefly first.
          setTimeout(() => router.push('/dashboard/jobs'), 800)
        }
      } catch (err) {
        // Defense in depth: the server action might throw if the platform
        // function times out. Surface the failure inline rather than
        // letting the error boundary take over the whole page.
        setResult({
          success: false,
          error:
            err instanceof Error
              ? `Scrape submission failed: ${err.message}`
              : 'Scrape submission failed — unknown error',
        })
      }
    })
  }

  const fieldErrors = !result?.success ? result?.fieldErrors : undefined

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="niche">Niche</Label>
        <Input
          id="niche"
          placeholder="e.g. cosmetic dentist, roofer, HVAC"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          disabled={isPending}
          required
        />
        {fieldErrors?.niche && (
          <p className="text-xs text-destructive">{fieldErrors.niche[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="city">City</Label>
        <Input
          id="city"
          placeholder="e.g. Austin TX, Phoenix AZ"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={isPending}
          required
        />
        {fieldErrors?.city && (
          <p className="text-xs text-destructive">{fieldErrors.city[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="maxResults">Max results</Label>
        <Input
          id="maxResults"
          type="number"
          min={5}
          max={200}
          value={maxResults}
          onChange={(e) => setMaxResults(e.target.value)}
          disabled={isPending}
          className="w-32"
        />
        <p className="text-xs text-muted-foreground">
          5–200 businesses. Default 50.
        </p>
      </div>

      <Button type="submit" disabled={isPending || !niche.trim() || !city.trim()}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isPending ? 'Starting scrape…' : 'Scrape'}
      </Button>

      {result && (
        <div
          className={`flex items-start gap-2 rounded-md border p-3 text-sm ${
            result.success
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-destructive/20 bg-destructive/5 text-destructive'
          }`}
        >
          {result.success ? (
            <>
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Scrape started</p>
                <p className="text-xs mt-0.5 font-mono opacity-70">
                  Job ID: {result.jobId}
                </p>
                <p className="text-xs font-mono opacity-70">
                  Apify run: {result.apifyRunId}
                </p>
              </div>
            </>
          ) : (
            <>
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{result.error}</p>
            </>
          )}
        </div>
      )}
    </form>
  )
}
