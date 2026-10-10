import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { captureServerEvent } from '@/lib/analytics/posthog-server'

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

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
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

      // Send receipt/unlock email via SES
      const [report] = await db
        .select({
          leadId: scorecardV3Reports.leadId,
        })
        .from(scorecardV3Reports)
        .where(eq(scorecardV3Reports.id, scorecardId))
        .limit(1)

      if (report?.leadId) {
        const { leads } = await import('@/db/schema')
        const [lead] = await db
          .select({ email: leads.email, name: leads.name })
          .from(leads)
          .where(eq(leads.id, report.leadId))
          .limit(1)

        if (lead?.email) {
          await sendUnlockEmail(lead.email, lead.name, scorecardId)
          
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

async function sendUnlockEmail(email: string, name: string, scorecardId: string) {
  const AWS_REGION = process.env.AWS_REGION || 'us-west-2'
  const SES_FROM_EMAIL = process.env.SES_FROM_EMAIL || 'Service Ghost <scorecards@news.serviceghostmail.com>'
  const SES_REPLY_TO_EMAIL = process.env.SES_REPLY_TO_EMAIL || 'hello@serviceghost.co'
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai'

  if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.warn('[email] SES credentials missing, skipping unlock email')
    return
  }

  try {
    const { SESClient, SendEmailCommand } = await import('@aws-sdk/client-ses')
    
    const client = new SESClient({
      region: AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    })

    const subject = 'Your full Job Leak Scorecard is unlocked'
    const reportUrl = `${APP_URL}/scorecard/${scorecardId}/v3`
    
    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Oxygen,Ubuntu,sans-serif;background:#f9f9f9;">
  <div style="max-width:600px;margin:40px auto;background:white;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
    <div style="background:#1F6A96;padding:32px 24px;text-align:center;">
      <h1 style="margin:0;color:white;font-size:24px;font-weight:600;">Your Full Scorecard is Ready</h1>
    </div>
    <div style="padding:32px 24px;">
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333;">Hi ${name},</p>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333;">
        Your full Job Leak Scorecard is now unlocked. You can see:
      </p>
      <ul style="margin:0 0 24px;padding-left:24px;font-size:16px;line-height:1.8;color:#333;">
        <li>Complete AI search rankings across all engines</li>
        <li>Your Maps grid position in every neighborhood</li>
        <li>Detailed speed breakdown by device</li>
        <li>Head-to-head competitor analysis</li>
        <li>All the job leak findings with evidence</li>
      </ul>
      <div style="text-align:center;margin:32px 0;">
        <a href="${reportUrl}" style="display:inline-block;background:#1F6A96;color:white;text-decoration:none;padding:14px 32px;border-radius:6px;font-size:16px;font-weight:600;">View Your Full Report</a>
      </div>
      <div style="background:#f5f5f5;border-radius:8px;padding:24px;margin:24px 0;">
        <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333;">
          <strong>Ready to fix these?</strong><br>
          Book a 15-minute call with Jason to walk through your scorecard and map out the fix plan. No pitch deck, no obligation.
        </p>
        <div style="text-align:center;">
          <a href="https://serviceghost.ai/book" style="display:inline-block;background:#1F6A96;color:white;text-decoration:none;padding:12px 28px;border-radius:6px;font-size:15px;font-weight:600;">Fix My Leaks</a>
        </div>
      </div>
      <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#666;border-top:1px solid #e0e0e0;padding-top:24px;">
        <strong>Your $97 credit:</strong><br>
        Your payment will be credited toward the Ghost System ($4,997) within 30 days of purchase.
      </p>
      <p style="margin:16px 0 0;font-size:14px;color:#999;">
        Questions? Reply to this email or reach out to ${SES_REPLY_TO_EMAIL}.
      </p>
    </div>
  </div>
</body>
</html>
`

    const textBody = `Hi ${name},

Your full Job Leak Scorecard is now unlocked.

View your full report:
${reportUrl}

Ready to fix these?
Book a 15-minute call with Jason to walk through your scorecard and map out the fix plan:
https://serviceghost.ai/book

Your $97 credit:
Your payment will be credited toward the Ghost System ($4,997) within 30 days of purchase.

Questions? Reply to this email or reach out to ${SES_REPLY_TO_EMAIL}.

— Service Ghost
`

    const command = new SendEmailCommand({
      Source: SES_FROM_EMAIL,
      ReplyToAddresses: [SES_REPLY_TO_EMAIL],
      Destination: { ToAddresses: [email] },
      Message: {
        Subject: { Data: subject, Charset: 'UTF-8' },
        Body: {
          Html: { Data: htmlBody, Charset: 'UTF-8' },
          Text: { Data: textBody, Charset: 'UTF-8' },
        },
      },
    })

    await client.send(command)
    console.log('[email] Unlock email sent', { email, scorecardId })
  } catch (error) {
    console.error('[email] Failed to send unlock email', { email, scorecardId, error })
  }
}
