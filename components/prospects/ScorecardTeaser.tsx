'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Loader2, ExternalLink, Copy, Check, Mail } from 'lucide-react'
import { upsertScorecard, updateScorecardStatus, emailScorecardLink, type ScorecardInput } from '@/app/(dashboard)/dashboard/prospects/[id]/scorecard-actions'
import type { ProspectScorecard } from '@/db/schema'

export function ScorecardTeaser({
  prospectId,
  prospectName,
  scorecard,
}: {
  prospectId: string
  prospectName: string
  scorecard: ProspectScorecard | null
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isEditing, setIsEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<ScorecardInput>>(() => {
    if (scorecard) {
      return {
        prospectId: scorecard.prospectId,
        overallScore: scorecard.overallScore,
        recommendedSku: scorecard.recommendedSku,
        skuPrice: scorecard.skuPrice,
        primaryLeak: scorecard.primaryLeak,
        jlSpeedFirstImpression: scorecard.jlSpeedFirstImpression,
        jlSpeedEvidence: scorecard.jlSpeedEvidence,
        jlPhoneTapToCall: scorecard.jlPhoneTapToCall,
        jlPhoneEvidence: scorecard.jlPhoneEvidence,
        jlBookingFormCapture: scorecard.jlBookingFormCapture,
        jlBookingEvidence: scorecard.jlBookingEvidence,
        jlAfterHoursMissed: scorecard.jlAfterHoursMissed,
        jlAfterHoursEvidence: scorecard.jlAfterHoursEvidence,
        jlOfferCta: scorecard.jlOfferCta,
        jlOfferEvidence: scorecard.jlOfferEvidence,
        jlOnSiteTrust: scorecard.jlOnSiteTrust,
        jlOnSiteTrustEvidence: scorecard.jlOnSiteTrustEvidence,
        jlFollowUpTracking: scorecard.jlFollowUpTracking,
        jlFollowUpEvidence: scorecard.jlFollowUpEvidence,
        ldMapsGbp: scorecard.ldMapsGbp,
        ldMapsEvidence: scorecard.ldMapsEvidence,
        ldLocalPackKeywords: scorecard.ldLocalPackKeywords,
        ldLocalPackEvidence: scorecard.ldLocalPackEvidence,
        ldNapConsistency: scorecard.ldNapConsistency,
        ldNapEvidence: scorecard.ldNapEvidence,
        ldServiceGeoPages: scorecard.ldServiceGeoPages,
        ldServiceGeoEvidence: scorecard.ldServiceGeoEvidence,
        ldReviewVolumeVsMarket: scorecard.ldReviewVolumeVsMarket,
        ldReviewEvidence: scorecard.ldReviewEvidence,
        status: scorecard.status as 'not_started' | 'in_progress' | 'completed' | 'delivered',
      }
    }
    return {
      prospectId,
      status: 'not_started' as const,
    }
  })

  const jobLeakTotal = (formData.jlSpeedFirstImpression || 0) +
    (formData.jlPhoneTapToCall || 0) +
    (formData.jlBookingFormCapture || 0) +
    (formData.jlAfterHoursMissed || 0) +
    (formData.jlOfferCta || 0) +
    (formData.jlOnSiteTrust || 0) +
    (formData.jlFollowUpTracking || 0)

  const localTotal = (formData.ldMapsGbp || 0) +
    (formData.ldLocalPackKeywords || 0) +
    (formData.ldNapConsistency || 0) +
    (formData.ldServiceGeoPages || 0) +
    (formData.ldReviewVolumeVsMarket || 0)

  const overall = jobLeakTotal + localTotal

  function handleSave() {
    setSaveError(null)
    startTransition(async () => {
      const result = await upsertScorecard({
        ...formData,
        prospectId,
        overallScore: overall,
      })
      if (!result.ok) {
        setSaveError(result.error || 'Scorecard save failed')
        return
      }
      setIsEditing(false)
      router.refresh()
    })
  }

  function handleStatusChange(status: 'not_started' | 'in_progress' | 'completed' | 'delivered') {
    setSaveError(null)
    startTransition(async () => {
      const result = await updateScorecardStatus(prospectId, status)
      if (!result.ok) {
        setSaveError(result.error || 'Status update failed')
        return
      }
      router.refresh()
    })
  }

  function copyShareLink() {
    const url = `${window.location.origin}/scorecard/${prospectId}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleEmailScorecard() {
    setEmailError(null)
    setEmailSent(false)
    startTransition(async () => {
      const result = await emailScorecardLink(prospectId)
      if (result.ok) {
        setEmailSent(true)
        setTimeout(() => setEmailSent(false), 3000)
        router.refresh()
      } else {
        setEmailError(result.error || 'Email send failed')
        setTimeout(() => setEmailError(null), 5000)
      }
    })
  }

  const statusBadgeClass = {
    not_started: 'bg-muted text-muted-foreground',
    in_progress: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
    completed: 'bg-blue-100 text-blue-900 dark:bg-blue-500/20 dark:text-blue-300',
    delivered: 'bg-green-100 text-green-900 dark:bg-green-500/20 dark:text-green-300',
  }[formData.status || 'not_started']

  if (!scorecard && !isEditing) {
    return (
      <div className="border rounded-lg p-6 space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold">Job Leak Scorecard</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          No scorecard yet. Click &quot;Start scorecard&quot; to fill the 7 Job Leak + 5 Local Dominance dimensions.
        </p>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground h-9 px-4 py-2 hover:bg-primary/90 transition-colors"
        >
          Start scorecard
        </button>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-muted/50 px-6 py-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5" />
          <div>
            <h3 className="font-semibold">Job Leak Scorecard</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              7 Job Leak + 5 Local Dominance dimensions
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-md font-medium ${statusBadgeClass}`}>
            {(formData.status || 'not_started').replace('_', ' ')}
          </span>
          {scorecard && (
            <>
              <button
                type="button"
                onClick={handleEmailScorecard}
                disabled={isPending}
                title="Email private scorecard link to prospect"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
              >
                {emailSent ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-green-600" />
                    <span className="text-green-600">Sent!</span>
                  </>
                ) : isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5" />
                    Email scorecard link
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={copyShareLink}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy share link'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Email error banner */}
      {saveError && <p role="alert" className="text-sm text-destructive">{saveError}</p>}
      {emailError && (
        <div className="px-6 py-3 bg-red-50 border-b border-red-100 text-sm text-red-900 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200">
          <strong>Email failed:</strong> {emailError}
        </div>
      )}

      {/* Overall Score */}
      <div className="px-6 py-4 border-b">
        <div className="flex items-baseline gap-3">
          <div className="text-4xl font-bold tabular-nums">{overall}</div>
          <div className="text-sm text-muted-foreground">/ 100 overall</div>
        </div>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Job Leak</span>
            <span className="tabular-nums font-medium">{jobLeakTotal} / 70</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500"
              style={{ width: `${(jobLeakTotal / 70) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>Local Dominance</span>
            <span className="tabular-nums font-medium">{localTotal} / 30</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500"
              style={{ width: `${(localTotal / 30) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {isEditing ? (
        <>
          {/* Edit Form */}
          <div className="px-6 py-4 space-y-6">
            {/* SKU & Leak */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Recommended SKU</label>
                <input
                  type="text"
                  value={formData.recommendedSku || ''}
                  onChange={(e) => setFormData({ ...formData, recommendedSku: e.target.value })}
                  placeholder="Job Capture Launch"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Price</label>
                <input
                  type="text"
                  value={formData.skuPrice || ''}
                  onChange={(e) => setFormData({ ...formData, skuPrice: e.target.value })}
                  placeholder="$4,997"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Primary leak</label>
              <input
                type="text"
                value={formData.primaryLeak || ''}
                onChange={(e) => setFormData({ ...formData, primaryLeak: e.target.value })}
                placeholder="No owned website to turn local interest into booked leads"
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            {/* Job Leak Dimensions */}
            <div>
              <h4 className="font-medium mb-3">Job Leak (7 checks, max 70)</h4>
              <div className="space-y-4">
                {([
                  { key: 'jlSpeedFirstImpression', evidence: 'jlSpeedEvidence', label: 'Speed & first impression', max: 10 },
                  { key: 'jlPhoneTapToCall', evidence: 'jlPhoneEvidence', label: 'Phone / tap-to-call', max: 10 },
                  { key: 'jlBookingFormCapture', evidence: 'jlBookingEvidence', label: 'Booking / form capture', max: 10 },
                  { key: 'jlAfterHoursMissed', evidence: 'jlAfterHoursEvidence', label: 'After-hours / missed inquiry', max: 10 },
                  { key: 'jlOfferCta', evidence: 'jlOfferEvidence', label: 'Offer & CTA', max: 10 },
                  { key: 'jlOnSiteTrust', evidence: 'jlOnSiteTrustEvidence', label: 'On-site trust', max: 10 },
                  { key: 'jlFollowUpTracking', evidence: 'jlFollowUpEvidence', label: 'Follow-up / tracking', max: 10 },
                ] as const).map((dim) => (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-baseline gap-2">
                      <label className="text-sm font-medium">{dim.label}</label>
                      <input
                        type="number"
                        min="0"
                        max={dim.max}
                        value={formData[dim.key] || 0}
                        onChange={(e) => setFormData({ ...formData, [dim.key]: parseInt(e.target.value) || 0 })}
                        className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground">/ {dim.max}</span>
                    </div>
                    <textarea
                      value={formData[dim.evidence] || ''}
                      onChange={(e) => setFormData({ ...formData, [dim.evidence]: e.target.value })}
                      placeholder="Evidence..."
                      rows={2}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Local Dominance Dimensions */}
            <div>
              <h4 className="font-medium mb-3">Local Dominance (5 checks, max 30)</h4>
              <div className="space-y-4">
                {([
                  { key: 'ldMapsGbp', evidence: 'ldMapsEvidence', label: 'Maps / GBP presence', max: 6 },
                  { key: 'ldLocalPackKeywords', evidence: 'ldLocalPackEvidence', label: 'Local pack / money keywords', max: 6 },
                  { key: 'ldNapConsistency', evidence: 'ldNapEvidence', label: 'NAP consistency', max: 6 },
                  { key: 'ldServiceGeoPages', evidence: 'ldServiceGeoEvidence', label: 'Service & geo pages', max: 6 },
                  { key: 'ldReviewVolumeVsMarket', evidence: 'ldReviewEvidence', label: 'Review volume vs market', max: 6 },
                ] as const).map((dim) => (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-baseline gap-2">
                      <label className="text-sm font-medium">{dim.label}</label>
                      <input
                        type="number"
                        min="0"
                        max={dim.max}
                        value={formData[dim.key] || 0}
                        onChange={(e) => setFormData({ ...formData, [dim.key]: parseInt(e.target.value) || 0 })}
                        className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground">/ {dim.max}</span>
                    </div>
                    <textarea
                      value={formData[dim.evidence] || ''}
                      onChange={(e) => setFormData({ ...formData, [dim.evidence]: e.target.value })}
                      placeholder="Evidence..."
                      rows={2}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Edit Actions */}
          <div className="px-6 py-4 bg-muted/50 border-t flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              disabled={isPending}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-md text-sm font-medium bg-primary text-primary-foreground h-9 px-4 py-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save scorecard
            </button>
          </div>
        </>
      ) : (
        <>
          {/* View Mode */}
          <div className="px-6 py-4 space-y-3">
            {formData.recommendedSku && (
              <div>
                <div className="text-xs text-muted-foreground">Recommended</div>
                <div className="text-sm font-medium">
                  {formData.recommendedSku} · {formData.skuPrice}
                </div>
              </div>
            )}
            {formData.primaryLeak && (
              <div>
                <div className="text-xs text-muted-foreground">Primary leak</div>
                <div className="text-sm">{formData.primaryLeak}</div>
              </div>
            )}

            {/* Dimension Bars */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-muted-foreground mb-2">Job Leak dimensions</div>
              {[
                { label: 'Speed & first impression', score: formData.jlSpeedFirstImpression || 0, max: 10 },
                { label: 'Phone / tap-to-call', score: formData.jlPhoneTapToCall || 0, max: 10 },
                { label: 'Booking / form capture', score: formData.jlBookingFormCapture || 0, max: 10 },
                { label: 'After-hours / missed', score: formData.jlAfterHoursMissed || 0, max: 10 },
                { label: 'Offer & CTA', score: formData.jlOfferCta || 0, max: 10 },
                { label: 'On-site trust', score: formData.jlOnSiteTrust || 0, max: 10 },
                { label: 'Follow-up / tracking', score: formData.jlFollowUpTracking || 0, max: 10 },
              ].map((dim, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-40 text-muted-foreground truncate">{dim.label}</span>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${(dim.score / dim.max) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right tabular-nums">{dim.score}/{dim.max}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-muted-foreground mb-2">Local Dominance dimensions</div>
              {[
                { label: 'Maps / GBP', score: formData.ldMapsGbp || 0, max: 6 },
                { label: 'Local pack / keywords', score: formData.ldLocalPackKeywords || 0, max: 6 },
                { label: 'NAP consistency', score: formData.ldNapConsistency || 0, max: 6 },
                { label: 'Service & geo pages', score: formData.ldServiceGeoPages || 0, max: 6 },
                { label: 'Review volume vs market', score: formData.ldReviewVolumeVsMarket || 0, max: 6 },
              ].map((dim, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-40 text-muted-foreground truncate">{dim.label}</span>
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500"
                      style={{ width: `${(dim.score / dim.max) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 text-right tabular-nums">{dim.score}/{dim.max}</span>
                </div>
              ))}
            </div>
          </div>

          {/* View Actions */}
          <div className="px-6 py-4 bg-muted/50 border-t flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStatusChange('in_progress')}
                disabled={isPending || formData.status === 'in_progress'}
                className="text-xs px-2 py-1 rounded-md border hover:bg-accent transition-colors disabled:opacity-50"
              >
                In progress
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange('completed')}
                disabled={isPending || formData.status === 'completed'}
                className="text-xs px-2 py-1 rounded-md border hover:bg-accent transition-colors disabled:opacity-50"
              >
                Completed
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange('delivered')}
                disabled={isPending || formData.status === 'delivered'}
                className="text-xs px-2 py-1 rounded-md border hover:bg-accent transition-colors disabled:opacity-50"
              >
                Delivered
              </button>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/scorecard/${prospectId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View share page
              </a>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                disabled={isPending}
                className="text-xs px-2 py-1 rounded-md border hover:bg-accent transition-colors"
              >
                Edit
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
