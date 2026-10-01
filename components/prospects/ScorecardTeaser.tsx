'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Loader2, ExternalLink, Copy, Check } from 'lucide-react'
import { upsertScorecard, updateScorecardStatus, type ScorecardInput } from '@/app/(dashboard)/dashboard/prospects/[id]/scorecard-actions'
import type { ProspectScorecard } from '@/db/schema'
import { SOCIAL_OVERALL_MAX, SOCIAL_PROFILES, socialGaps, socialTotal } from '@/lib/scorecard/social'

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
        smFacebookScore: scorecard.smFacebookScore,
        smFacebookUrl: scorecard.smFacebookUrl,
        smFacebookEvidence: scorecard.smFacebookEvidence,
        smInstagramScore: scorecard.smInstagramScore,
        smInstagramUrl: scorecard.smInstagramUrl,
        smInstagramEvidence: scorecard.smInstagramEvidence,
        smYoutubeScore: scorecard.smYoutubeScore,
        smYoutubeUrl: scorecard.smYoutubeUrl,
        smYoutubeEvidence: scorecard.smYoutubeEvidence,
        smTiktokScore: scorecard.smTiktokScore,
        smTiktokUrl: scorecard.smTiktokUrl,
        smTiktokEvidence: scorecard.smTiktokEvidence,
        smOverallScore: scorecard.smOverallScore,
        smGap1Title: scorecard.smGap1Title,
        smGap1Evidence: scorecard.smGap1Evidence,
        smGap1Fix: scorecard.smGap1Fix,
        smGap2Title: scorecard.smGap2Title,
        smGap2Evidence: scorecard.smGap2Evidence,
        smGap2Fix: scorecard.smGap2Fix,
        smGap3Title: scorecard.smGap3Title,
        smGap3Evidence: scorecard.smGap3Evidence,
        smGap3Fix: scorecard.smGap3Fix,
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
  const socialScore = socialTotal(formData)

  function handleSave() {
    startTransition(async () => {
      await upsertScorecard({
        ...formData,
        prospectId,
        overallScore: overall,
        smOverallScore: socialScore,
      })
      setIsEditing(false)
      router.refresh()
    })
  }

  function handleStatusChange(status: 'not_started' | 'in_progress' | 'completed' | 'delivered') {
    startTransition(async () => {
      await updateScorecardStatus(prospectId, status)
      router.refresh()
    })
  }

  function copyShareLink() {
    const url = `${window.location.origin}/scorecard/${prospectId}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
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
          No scorecard yet. Click "Start scorecard" to fill Job Leak, Local Dominance, and social profiles.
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
              7 Job Leak + 5 Local Dominance + social profiles
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded-md font-medium ${statusBadgeClass}`}>
            {(formData.status || 'not_started').replace('_', ' ')}
          </span>
          {scorecard && (
            <button
              type="button"
              onClick={copyShareLink}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy share link'}
            </button>
          )}
        </div>
      </div>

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
          <div className="flex items-center justify-between text-sm">
            <span>Social profiles</span>
            <span className="tabular-nums font-medium">{socialScore} / {SOCIAL_OVERALL_MAX}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-muted-foreground"
              style={{ width: `${(socialScore / SOCIAL_OVERALL_MAX) * 100}%` }}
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
                {[
                  { key: 'jlSpeedFirstImpression', label: 'Speed & first impression', max: 10 },
                  { key: 'jlPhoneTapToCall', label: 'Phone / tap-to-call', max: 10 },
                  { key: 'jlBookingFormCapture', label: 'Booking / form capture', max: 10 },
                  { key: 'jlAfterHoursMissed', label: 'After-hours / missed inquiry', max: 10 },
                  { key: 'jlOfferCta', label: 'Offer & CTA', max: 10 },
                  { key: 'jlOnSiteTrust', label: 'On-site trust', max: 10 },
                  { key: 'jlFollowUpTracking', label: 'Follow-up / tracking', max: 10 },
                ].map((dim) => (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-baseline gap-2">
                      <label className="text-sm font-medium">{dim.label}</label>
                      <input
                        type="number"
                        min="0"
                        max={dim.max}
                        value={(formData as any)[dim.key] || 0}
                        onChange={(e) => setFormData({ ...formData, [dim.key]: parseInt(e.target.value) || 0 })}
                        className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground">/ {dim.max}</span>
                    </div>
                    <textarea
                      value={(formData as any)[`${dim.key}Evidence`] || ''}
                      onChange={(e) => setFormData({ ...formData, [`${dim.key}Evidence`]: e.target.value })}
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
                {[
                  { key: 'ldMapsGbp', label: 'Maps / GBP presence', max: 6 },
                  { key: 'ldLocalPackKeywords', label: 'Local pack / money keywords', max: 6 },
                  { key: 'ldNapConsistency', label: 'NAP consistency', max: 6 },
                  { key: 'ldServiceGeoPages', label: 'Service & geo pages', max: 6 },
                  { key: 'ldReviewVolumeVsMarket', label: 'Review volume vs market', max: 6 },
                ].map((dim) => (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-baseline gap-2">
                      <label className="text-sm font-medium">{dim.label}</label>
                      <input
                        type="number"
                        min="0"
                        max={dim.max}
                        value={(formData as any)[dim.key] || 0}
                        onChange={(e) => setFormData({ ...formData, [dim.key]: parseInt(e.target.value) || 0 })}
                        className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground">/ {dim.max}</span>
                    </div>
                    <textarea
                      value={(formData as any)[`${dim.key}Evidence`] || ''}
                      onChange={(e) => setFormData({ ...formData, [`${dim.key}Evidence`]: e.target.value })}
                      placeholder="Evidence..."
                      rows={2}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Social profiles */}
            <div>
              <h4 className="font-medium mb-1">Social profiles (4 checks, max {SOCIAL_OVERALL_MAX})</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Companion rating — not part of /100. Maps / GBP stays under Local Dominance.
              </p>
              <div className="space-y-4">
                {SOCIAL_PROFILES.map((profile) => (
                  <div key={profile.id} className="space-y-1.5">
                    <div className="flex items-baseline gap-2">
                      <label className="text-sm font-medium">{profile.label}</label>
                      <input
                        type="number"
                        min="0"
                        max={profile.max}
                        value={formData[profile.scoreKey] || 0}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [profile.scoreKey]: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-16 rounded-md border border-input bg-background px-2 py-1 text-sm tabular-nums"
                      />
                      <span className="text-xs text-muted-foreground">/ {profile.max}</span>
                    </div>
                    <input
                      type="url"
                      value={formData[profile.urlKey] || ''}
                      onChange={(e) => setFormData({ ...formData, [profile.urlKey]: e.target.value })}
                      placeholder={`${profile.label} URL`}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    />
                    <textarea
                      value={formData[profile.evidenceKey] || ''}
                      onChange={(e) => setFormData({ ...formData, [profile.evidenceKey]: e.target.value })}
                      placeholder="What a homeowner finds — last post, booking door, missing page…"
                      rows={2}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Named social gaps */}
            <div>
              <h4 className="font-medium mb-1">Three social gaps</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Named gaps the owner can act on. If blank, the share page uses the three weakest profiles.
              </p>
              <div className="space-y-4">
                {([1, 2, 3] as const).map((n) => {
                  const titleKey = `smGap${n}Title` as const
                  const evidenceKey = `smGap${n}Evidence` as const
                  const fixKey = `smGap${n}Fix` as const
                  return (
                    <div key={n} className="space-y-1.5">
                      <label className="text-sm font-medium">Gap {n}</label>
                      <input
                        type="text"
                        value={formData[titleKey] || ''}
                        onChange={(e) => setFormData({ ...formData, [titleKey]: e.target.value })}
                        placeholder="Facebook page has no estimate door"
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      />
                      <textarea
                        value={formData[evidenceKey] || ''}
                        onChange={(e) => setFormData({ ...formData, [evidenceKey]: e.target.value })}
                        placeholder="Evidence…"
                        rows={2}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                      />
                      <textarea
                        value={formData[fixKey] || ''}
                        onChange={(e) => setFormData({ ...formData, [fixKey]: e.target.value })}
                        placeholder="What to fix first…"
                        rows={2}
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                      />
                    </div>
                  )
                })}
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

            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                Social profiles (not part of /100)
              </div>
              {SOCIAL_PROFILES.map((profile) => {
                const score = formData[profile.scoreKey] || 0
                return (
                  <div key={profile.id} className="flex items-center gap-2 text-xs">
                    <span className="w-40 text-muted-foreground truncate">{profile.label}</span>
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-muted-foreground"
                        style={{ width: `${(score / profile.max) * 100}%` }}
                      />
                    </div>
                    <span className="w-10 text-right tabular-nums">{score}/{profile.max}</span>
                  </div>
                )
              })}
              {socialGaps(formData).length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-xs font-medium text-muted-foreground">Gaps to improve</div>
                  {socialGaps(formData).map((gap) => (
                    <div key={gap.n} className="text-xs">
                      <span className="font-medium">{gap.n} · {gap.title}</span>
                      {gap.evidence && (
                        <p className="text-muted-foreground mt-0.5">{gap.evidence}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
