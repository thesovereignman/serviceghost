import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { sendEmailViaSES } from '@/lib/email/ses'
import { generateUnlockReceiptEmailV3 } from '@/lib/email/templates-v3'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'
import { syncScorecardUnlockToGhl } from '@/lib/ghl/sync-unlock'
import { resolveScorecardUnlock, type ScorecardUnlockContext } from '@/lib/scorecard/unlock-metadata'

const STRIPE_API_VERSION = '2026-09-30.endive' as const

export async function POST(request: NextRequest) {
  // Signature verification only needs the webhook secret. The secret key is
  // only needed later, to look up Payment Link metadata.
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('[stripe-webhook] STRIPE_WEBHOOK_SECRET is not set')
    return NextResponse.json({ error: 'Stripe webhook not configured' }, { status: 500 })
  }

  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = Stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error('[stripe-webhook] Signature verification failed', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.Checkout.Session
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai'

  // 1. Is this a scorecard unlock? Session metadata first, then the Payment Link's.
  let unlock = resolveScorecardUnlock(session.metadata, null, APP_URL)

  if (!unlock && session.payment_link) {
    const stripeKey = process.env.STRIPE_SECRET_KEY
    if (!stripeKey) {
      // Can't tell without the key. 500 so Stripe retries once the key is set.
      console.error('[stripe-webhook] STRIPE_SECRET_KEY missing; cannot read payment link metadata', {
        sessionId: session.id,
      })
      return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 })
    }
    try {
      const stripe = new Stripe(stripeKey, { apiVersion: STRIPE_API_VERSION })
      const linkId =
        typeof session.payment_link === 'string' ? session.payment_link : session.payment_link.id
      const link = await stripe.paymentLinks.retrieve(linkId)
      unlock = resolveScorecardUnlock(session.metadata, link.metadata, APP_URL)
    } catch (err) {
      console.error('[stripe-webhook] Failed to retrieve payment link', { sessionId: session.id, err })
      return NextResponse.json({ error: 'Failed to read payment link' }, { status: 500 })
    }
  }

  if (!unlock) {
    return NextResponse.json({ received: true, ignored: 'not_scorecard_unlock' })
  }

  if (session.payment_status === 'unpaid') {
    console.warn('[stripe-webhook] Scorecard checkout completed but unpaid; skipping', {
      sessionId: session.id,
    })
    return NextResponse.json({ received: true, ignored: 'unpaid' })
  }

  // 2. DB-backed reports: mark unlocked + existing SES receipt (unchanged behavior).
  if (unlock.scorecardId) {
    const failed = await unlockDbScorecard(unlock.scorecardId, session.id, APP_URL)
    if (failed) return failed
  }

  // 3. GHL: upsert buyer + scorecard_url, tag scorecard-unlocked -> GHL workflow emails + texts.
  await syncBuyerToGhl(session, unlock)

  return NextResponse.json({ received: true })
}

async function syncBuyerToGhl(session: Stripe.Checkout.Session, unlock: ScorecardUnlockContext) {
  const customer = session.customer_details
  const email = customer?.email ?? session.customer_email ?? null
  try {
    const result = await syncScorecardUnlockToGhl({
      email,
      name: customer?.name ?? null,
      phone: customer?.phone ?? null,
      scorecardUrl: unlock.scorecardUrl,
      prospect: unlock.prospect,
      scorecardId: unlock.scorecardId,
      sessionId: session.id,
    })
    if (!result.synced) {
      console.error('[stripe-webhook] GHL unlock sync did not complete', {
        sessionId: session.id,
        reason: result.reason,
      })
    }
  } catch (err) {
    // syncScorecardUnlockToGhl never throws, but never let GHL fail the webhook.
    console.error('[stripe-webhook] GHL unlock sync threw', { sessionId: session.id, err })
  }

  if (!unlock.scorecardId && email) {
    await captureServerEvent(email, 'unlock_paid', {
      prospect: unlock.prospect,
      amount: (session.amount_total ?? 9700) / 100,
      session_id: session.id,
      metadata_source: unlock.metadataSource,
    }).catch((err) => console.error('[stripe-webhook] PostHog capture failed', err))
  }
}

/** Returns a 500 response on failure (so Stripe retries), or null on success. */
async function unlockDbScorecard(
  scorecardId: string,
  sessionId: string,
  appUrl: string
): Promise<NextResponse | null> {
  try {
    const { db } = await import('@/db')
    const { scorecardV3Reports } = await import('@/db/schema')

    await db
      .update(scorecardV3Reports)
      .set({ unlockedAt: new Date() })
      .where(eq(scorecardV3Reports.id, scorecardId))

    console.log('[stripe-webhook] Unlocked scorecard', { scorecardId, sessionId })

    // Send receipt/unlock email via SES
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
        await sendUnlockEmail({
          email: lead.email,
          name: lead.name,
          businessName: (report.payload as any)?.businessName ?? lead.businessName ?? 'your business',
          score: (report.payload as any)?.result?.scores?.total ?? 0,
          scorecardId,
          leadId: report.leadId,
          appUrl,
        })

        await captureServerEvent(lead.email, 'unlock_paid', {
          scorecard_id: scorecardId,
          amount: 97,
          session_id: sessionId,
        })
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

          await sendUnlockEmail({
            email: lead.email,
            name: lead.name,
            businessName: (report.payload as any)?.businessName ?? lead.businessName ?? 'your business',
            score: (report.payload as any)?.result?.scores?.total ?? 0,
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
    }
    return null
  } catch (error) {
    console.error('[stripe-webhook] Failed to unlock scorecard', { scorecardId, error })
    return NextResponse.json({ error: 'Failed to unlock scorecard' }, { status: 500 })
  }
}

async function sendUnlockEmail(params: {
  email: string
  name: string
  businessName: string
  score: number
  scorecardId: string
  leadId: string
  appUrl: string
}) {
  const { email, name, businessName, score, scorecardId, leadId, appUrl } = params
  const SES_REPLY_TO_EMAIL = process.env.SES_REPLY_TO_EMAIL || 'hello@serviceghost.co'

  const reportUrl = `${appUrl}/scorecard/${scorecardId}/v3?unlocked=true`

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
