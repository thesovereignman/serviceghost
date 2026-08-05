// Lead capture → Supabase (managed Postgres behind PostgREST).
// The anon key below is a publishable client key — safe to ship in front-end
// code. Row Level Security on public.leads permits INSERT only; reads,
// updates and deletes are denied to the public site.
// NEXT_PUBLIC_ so the values are inlined into the client bundle at build time;
// this file runs in the browser. (The standalone Vite build read the same two
// values from import.meta.env.)
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://eubevgknaprutpptpark.supabase.co'
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV1YmV2Z2tuYXBydXRwcHRwYXJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzMzY5MjEsImV4cCI6MjEwMDkxMjkyMX0.ppE95lsjmKhxWpV0hPuQpqpw3AiW-o0OFpTsSJXNp-g'

export type LeadInput = {
  email: string
  source: string
  tier?: string
  honeypot: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function submitLead({ email, source, tier, honeypot }: LeadInput): Promise<boolean> {
  const clean = email.trim()
  // Hidden field was filled: a bot. Pretend success, store nothing.
  if (honeypot.trim() !== '') return true
  if (!EMAIL_RE.test(clean)) return false
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ email: clean, source, tier: tier ?? null }),
    })
    return res.ok
  } catch {
    return false
  }
}
