import { db } from '@/db'
import { sql } from 'drizzle-orm'
import { GROWTHOS_COMPANY, GROWTHOS_LOCATION } from '@/lib/analytics/booking/calendar'
import {
  deliverFormContact,
  formFieldTypes,
  safeFormsError,
  verifyFormsDestination,
  type FormLead,
} from './forms-client'

const ranks = { built: 1, sent: 2, opened: 3, paid: 4, delivered: 5 } as const
type Stage = keyof typeof ranks
type Row = FormLead & {
  fields: Record<string, string | number>
  tags: string[]
  revision: number
  delivered_revision: number
  suppressed: boolean
  eligible: boolean
}

export async function queueScorecardStage(
  leadId: string,
  stage: Stage,
  fields: Record<string, string | number>,
  tags: string[],
) {
  if (process.env.VERCEL_ENV !== 'production') return
  // Caller must name the persisted lead. Lower-ranked late stages can fill missing fields,
  // but never overwrite the current stage. The CRM worker uses the resulting snapshot.
  const rank = ranks[stage]
  const payload = JSON.stringify(fields)
  const tagArray = JSON.stringify(tags)
  await db.execute(sql`WITH event AS (SELECT ${rank}::integer AS rank, ${payload}::jsonb AS fields,
      ARRAY(SELECT jsonb_array_elements_text(${tagArray}::jsonb)) AS tags)
    UPDATE sg_growthos_form_outbox q SET
      fields=CASE WHEN event.rank>=q.stage_rank THEN q.fields || event.fields ELSE event.fields || q.fields END,
      tags=ARRAY(SELECT DISTINCT unnest(q.tags || event.tags)),
      stage_rank=greatest(q.stage_rank,event.rank),revision=q.revision+1,next_attempt_at=now(),attempts=0
    FROM event,leads l WHERE q.lead_id=${leadId} AND l.id=q.lead_id AND q.released
      AND l.source IN ('assessment','scorecard') AND l.email_confirmed_at IS NOT NULL AND l.status IS DISTINCT FROM 'spam'
      AND (q.fields IS DISTINCT FROM (CASE WHEN event.rank>=q.stage_rank THEN q.fields || event.fields ELSE event.fields || q.fields END)
        OR NOT(q.tags @> event.tags) OR event.rank>q.stage_rank)`)
}

export async function drainWebsiteForms(leadId?: string) {
  const ids = await verifyFormsDestination()
  const summary = {
    location: GROWTHOS_LOCATION,
    company: GROWTHOS_COMPANY,
    delivered: 0,
    failed: 0,
    suppressed: 0,
    last_error: null as string | null,
    missing_fields: Object.keys(formFieldTypes).filter((key) => !ids.has(key)),
  }
  // Per-row locking serializes delivery and guarantees a failed upsert or tag call remains retryable.
  for (let i = 0; i < (leadId ? 1 : 3); i++) {
    const outcome = await db.transaction(async (tx) => {
      const [lead] =
        await tx.execute<Row>(sql`SELECT q.*,l.name,l.email,l.phone,l.website_url,l.business_name,l.business_type,l.source,
         (l.status IS DISTINCT FROM 'spam' AND (l.source NOT IN ('assessment','scorecard') OR l.email_confirmed_at IS NOT NULL)) AS eligible,
         EXISTS(SELECT 1 FROM email_suppressions s WHERE lower(s.email)=lower(l.email)) AS suppressed
        FROM sg_growthos_form_outbox q JOIN leads l ON l.id=q.lead_id
        WHERE q.released AND q.delivered_revision<q.revision AND q.next_attempt_at<=now()
          ${leadId ? sql`AND q.lead_id=${leadId}` : sql``}
        ORDER BY q.next_attempt_at,q.lead_id LIMIT 1 FOR UPDATE OF q SKIP LOCKED`)
      if (!lead) return null
      if (!lead.eligible || lead.suppressed) {
        await tx.execute(sql`UPDATE sg_growthos_form_outbox SET delivered_revision=revision,last_error='suppressed',delivered_at=now()
          WHERE lead_id=${lead.lead_id}`)
        return 'suppressed' as const
      }
      try {
        const id = await deliverFormContact(lead, lead.fields, lead.tags, ids)
        await tx.execute(sql`UPDATE sg_growthos_form_outbox SET delivered_revision=revision,contact_id=${id},
          delivered_at=now(),attempts=0,last_error=null WHERE lead_id=${lead.lead_id}`)
        return 'delivered' as const
      } catch (error) {
        const reason = safeFormsError(error)
        await tx.execute(sql`UPDATE sg_growthos_form_outbox SET last_error=${reason},attempts=attempts+1,
          next_attempt_at=now()+interval '1 minute'*least(60,power(2,least(attempts,6))) WHERE lead_id=${lead.lead_id}`)
        summary.last_error = reason
        return 'failed' as const
      }
    })
    if (!outcome) break
    summary[outcome]++
  }
  return summary
}
