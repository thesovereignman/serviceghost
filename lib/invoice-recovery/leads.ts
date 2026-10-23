export const LEAD_SOURCES = ['hero', 'nav', 'demo', 'final', 'pricing'] as const;
export const PRICING_TIERS = ['Free Lookback', 'Full Recovery', 'Enterprise Recovery'] as const;
export type LeadSource = typeof LEAD_SOURCES[number];
export type PricingTier = typeof PRICING_TIERS[number];

export const SIGNUP_SUCCESS = "You're on the founding-group list. Within the next few weeks you'll get one email telling you exactly what to send us — 90 days of invoices from one distributor plus your signed contract — and when your lookback starts.";
export const SIGNUP_UNAVAILABLE = 'Signups are not open yet. Please try again shortly.';
export const SIGNUP_FAILED = "We couldn't save your email. Please try again.";
export const INVALID_EMAIL = 'Please enter a valid email address.';

export class LeadSubmissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LeadSubmissionError';
  }
}

export interface LeadSubmission {
  email: string;
  source: LeadSource;
  tier?: PricingTier;
  honeypot?: string;
}

export type LeadSubmissionResult =
  | { status: 'saved'; id: string }
  | { status: 'discarded' };

/** Resolves as saved only after Firestore acknowledges the create. */
export async function submitLead(input: LeadSubmission): Promise<LeadSubmissionResult> {
  // Deliberately mimic completion for bots, without touching Firebase or logging PII.
  if (input.honeypot) return { status: 'discarded' };

  const email = input.email.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new LeadSubmissionError(INVALID_EMAIL);
  }
  if (!(LEAD_SOURCES as readonly string[]).includes(input.source)) {
    throw new LeadSubmissionError(SIGNUP_FAILED);
  }
  if (input.source === 'pricing') {
    if (!input.tier || !(PRICING_TIERS as readonly string[]).includes(input.tier)) {
      throw new LeadSubmissionError(SIGNUP_FAILED);
    }
  } else if (input.tier !== undefined) {
    throw new LeadSubmissionError(SIGNUP_FAILED);
  }

  try {
    // Download Firebase only when a real, validated submission needs persistence.
    const [{ addDoc, collection, serverTimestamp }, { getLeadDatabase }] = await Promise.all([
      import('firebase/firestore/lite'),
      import('./firebase'),
    ]);
    const db = getLeadDatabase();
    if (!db) throw new LeadSubmissionError(SIGNUP_UNAVAILABLE);
    const payload = {
      email,
      timestamp: serverTimestamp(),
      source: input.source,
      ...(input.source === 'pricing' ? { tier: input.tier } : {}),
    };
    const saved = await addDoc(collection(db, 'leads'), payload);
    return { status: 'saved', id: saved.id };
  } catch (error) {
    if (error instanceof LeadSubmissionError) throw error;
    throw new LeadSubmissionError(SIGNUP_FAILED);
  }
}
