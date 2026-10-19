import { isAuthenticated } from '@/lib/auth/password'
import { dashboard } from '@/lib/giveaway/store'

export const dynamic='force-dynamic'
const cell=(value:unknown)=>`"${String(value??'').replaceAll('"','""')}"`
export async function GET() {
  if (!await isAuthenticated()) return new Response('Unauthorized',{status:401})
  const { entries }=await dashboard()
  const rows=[['Entry ID','Created UTC','Name','Email','Phone','Business','Category','Specific trade','State','Website','Need','Inquiry method','Challenge','Attribution','Source','Review','Reason','Email marketing consent','SMS marketing consent','Admin SMS consent','Consent version'],...entries.map(e=>[e.id,e.created_at.toISOString(),e.name,e.email,e.phone,e.business,e.business_type,e.trade,e.state,e.website,e.track,e.inquiry_method,e.challenge,JSON.stringify(e.attribution),e.source,e.review_state,e.review_reason,e.email_consent,e.sms_consent,e.admin_sms_consent,e.consent_version])]
  return new Response(rows.map(row=>row.map(cell).join(',')).join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="golden-ticket-entries.csv"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}
