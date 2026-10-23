import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { sendEmailViaSES } from '@/lib/email/ses'
import { generateUnlockReceiptEmailV3 } from '@/lib/email/templates-v3'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'
import { syncScorecardToGhl } from '@/lib/ghl/sync-scorecard'

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-09-30.endive',
  })

  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err) {
    console.error('[stripe-webhook] Signature verification failed', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as Stripe.Checkout.Session
    // Checkout completion can precede settlement for delayed payment methods.
    // Their later async-success event enters this same paid-only path.
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ received: true })
    }
    const scorecardId = session.metadata?.scorecard_id

    if (!scorecardId) {
      console.error('[stripe-webhook] No scorecard_id in session metadata', { sessionId: session.id })
      return NextResponse.json({ error: 'Missing scorecard_id' }, { status: 400 })
    }

    try {
      const { db } = await import('@/db')
      const { scorecardV3Reports } = await import('@/db/schema')

      await db
        .update(scorecardV3Reports)
        .set({ unlockedAt: new Date() })
        .where(eq(scorecardV3Reports.id, scorecardId))

      console.log('[stripe-webhook] Unlocked scorecard', { scorecardId, sessionId: session.id })

      // Preserve notification retries even when an earlier attempt unlocked the
      // report before failing. Deduplication needs a durable delivery record.
      const [report] = await db
        .select({
          leadId: scorecardV3Reports.leadId,
          payload: scorecardV3Reports.payload,
        })
        .from(scorecardV3Reports)
        .where(eq(scorecardV3Reports.id, scorecardId))
        .limit(1)

      if (report?.leadId) {
        const { leads } = await import('@/db/schema')
        const [lead] = await db
          .select({ email: leads.email, name: leads.name, businessName: leads.businessName })
          .from(leads)
          .where(eq(leads.id, report.leadId))
          .limit(1)

        if (lead?.email) {
          try {
            const paid = await syncScorecardToGhl({
              email: lead.email,
              name: lead.name,
              stage: 'paid',
            })
            if (!paid.synced) {
              console.log('[ghl-scorecard-sync] paid skipped', {
                scorecardId,
                reason: paid.reason,
              })
            }
          } catch (err) {
            console.error('[ghl-scorecard-sync] paid failed (non-blocking)', {
              scorecardId,
              error: err instanceof Error ? err.message : 'unknown',
            })
          }

          const receipt = receiptDetails(report.payload)
          await sendUnlockEmail({
            email: lead.email,
            name: lead.name,
            businessName: receipt.businessName ?? lead.businessName ?? 'your business',
            score: receipt.score,
            scorecardId,
            leadId: report.leadId,
          })
          
          // Track PostHog event
          await captureServerEvent('unlock_paid', lead.email, {
            scorecard_id: scorecardId,
            amount: 97,
            session_id: session.id,
          })
        }
      }
    } catch (error) {
      console.error('[stripe-webhook] Failed to unlock scorecard', { scorecardId, error })
      return NextResponse.json({ error: 'Failed to unlock scorecard' }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}

function receiptDetails(payload: unknown): { businessName: string | null; score: number } {
  const report = asRecord(payload)
  const total = asRecord(asRecord(report.result).scores).total
  return {
    businessName: typeof report.businessName === 'string' ? report.businessName : null,
    score: typeof total === 'number' && Number.isFinite(total) ? total : 0,
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

async function sendUnlockEmail(params: {
  email: string
  name: string
  businessName: string
  score: number
  scorecardId: string
  leadId: string
}) {
  const { email, name, businessName, score, scorecardId, leadId } = params
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai'
  const SES_REPLY_TO_EMAIL = process.env.SES_REPLY_TO_EMAIL || 'hello@serviceghost.co'
  
  const reportUrl = `${APP_URL}/scorecard/${scorecardId}/v3?unlocked=true`

  const { subject, html, text } = generateUnlockReceiptEmailV3({
    name,
    businessName,
    score,
    reportUrl,
    bookUrl: BOOK_URL,
    leadId,
  })

  try {
    const result = await sendEmailViaSES({
      to: [email],
      subject,
      html,
      text,
      replyTo: SES_REPLY_TO_EMAIL,
    })

    if (result.success) {
      console.log('[email] Unlock email sent via V3 template', { email, scorecardId, messageId: result.messageId })
      try {
        const delivered = await syncScorecardToGhl({
          email,
          name,
          fullUrl: reportUrl,
          score,
          stage: 'delivered',
        })
        if (!delivered.synced) {
          console.log('[ghl-scorecard-sync] delivered skipped', {
            scorecardId,
            reason: delivered.reason,
          })
        }
      } catch (err) {
        console.error('[ghl-scorecard-sync] delivered failed (non-blocking)', {
          scorecardId,
          error: err instanceof Error ? err.message : 'unknown',
        })
      }
    } else {
      console.error('[email] Failed to send unlock email', { email, scorecardId, error: result.error })
    }
  } catch (error) {
    console.error('[email] Exception sending unlock email', { email, scorecardId, error })
  }
}
