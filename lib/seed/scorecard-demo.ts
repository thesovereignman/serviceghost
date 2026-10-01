/**
 * Demo prospect with filled scorecard for screenshots.
 * Uses APT numbers from lib/apt/scorecard.ts
 */

import type { Prospect, ProspectScorecard } from '@/db/schema'

export const DEMO_PROSPECT_ID = '00000000-0000-0000-0000-000000000001'

export const demoProspect: Partial<Prospect> = {
  id: DEMO_PROSPECT_ID,
  name: 'Precision Roofing & Restoration',
  niche: 'Roofing',
  city: 'Tampa',
  address: '4801 Dale Mabry Hwy, Tampa, FL 33614',
  phone: '(813) 555-7663',
  email: 'contact@precisionrooftampa.com',
  websiteUrl: 'https://precisionrooftampa.com',
  rating: '4.6',
  reviewCount: 47,
  yearsOnMap: 8,
  pagespeedMobile: 42,
  pagespeedDesktop: 68,
  sslValid: true,
  hasWebsite: true,
  qualificationScore: 72,
  qualificationTier: 'gold',
  status: 'qualified',
}

export const demoScorecard: Partial<ProspectScorecard> = {
  prospectId: DEMO_PROSPECT_ID,
  overallScore: 38,
  recommendedSku: 'Job Capture Launch',
  skuPrice: '$4,997',
  primaryLeak: 'No owned website to turn local interest into booked jobs',

  // Job Leak (26/70 from APT)
  jlSpeedFirstImpression: 2,
  jlSpeedEvidence:
    'Lighthouse mobile on https://precisionrooftampa.com/ (2026-09-02): Performance 42, LCP 12.8 s, Speed Index 6.9 s. LCP is a hero slideshow image with 10.1 s of load delay. Two raw images (~8 MB each) plus embedded Google Maps iframe ride the first load.',
  jlPhoneTapToCall: 5,
  jlPhoneEvidence:
    'Phone number visible in header but not tap-to-call on mobile. No click-to-call tracking. After-hours calls go to voicemail with no text-back offer. Business hours not displayed on homepage.',
  jlBookingFormCapture: 4,
  jlBookingEvidence:
    'Contact form is generic WordPress Contact Form 7. No booking path for estimates. Form submissions go to a Gmail inbox. No automated confirmation or follow-up sequence.',
  jlAfterHoursMissed: 3,
  jlAfterHoursEvidence:
    'Service demand spikes 5–9 pm after homeowners finish work. No chat, no missed-call text-back, no hours on homepage. Evening inquiries sit in voicemail until morning — if they sit at all.',
  jlOfferCta: 5,
  jlOfferEvidence:
    'Homepage has "Free Estimate" CTA but no urgency, no seasonal offer, no social proof above fold. CTA leads to a generic contact form, not a dedicated estimate landing page.',
  jlOnSiteTrust: 4,
  jlOnSiteTrustEvidence:
    'Google reviews (47 at 4.6) are not displayed on homepage. No photo gallery of completed jobs. Team page exists but no credentials or certifications shown. Homeowner testimonials buried on separate page.',
  jlFollowUpTracking: 3,
  jlFollowUpEvidence:
    'Contact Form 7 submissions land in Gmail with no CRM integration. No automated follow-up sequence. No way to track estimate-to-close conversion. Lost leads vanish into the inbox.',

  // Local Dominance (16/30 from APT)
  ldMapsGbp: 3,
  ldMapsEvidence:
    'Google Business Profile exists (4.6 / 47 reviews). Posts are inconsistent (last post 4 months ago). Photos are outdated (2023 roof jobs). Hours correct but no service area defined.',
  ldLocalPackKeywords: 2,
  ldLocalPackEvidence:
    'Local pack search for "roofing tampa" shows 3 competitors above Precision. "roof repair tampa" does not list them at all. "emergency roof repair" shows competitors 1–8, Precision not visible.',
  ldNapConsistency: 4,
  ldNapEvidence:
    'Homepage footer: 4801 Dale Mabry Hwy. Google Maps: 4801 Dale Mabry Highway (inconsistent abbreviation). Contact page: Suite 2A not in footer. Phone format varies (+1 vs parentheses).',
  ldServiceGeoPages: 3,
  ldServiceGeoEvidence:
    'Service pages exist (roof repair, replacement, inspection) but no geo-targeting. No "Roofing in South Tampa" or "Westchase Roof Repair" pages. Generic service descriptions with no local landmarks or neighborhoods.',
  ldReviewVolumeVsMarket: 4,
  ldReviewEvidence:
    'Precision has 47 Google reviews at 4.6. Top 3 competitors in Tampa: Arry\'s Roofing (847 reviews, 4.9), Quality Roofing Solutions (312 reviews, 4.8), Authentic Roofing (201 reviews, 4.7). Review velocity is ~1 per month vs competitors at 8–12/month.',

  // Social presence (7/20) — companion rating, not part of /100
  smFacebookScore: 2,
  smFacebookUrl: 'https://www.facebook.com/precisionrooftampa',
  smFacebookEvidence:
    'Facebook page exists. About tab has the phone. No click-to-call, no estimate form, no messenger greeting. Last post is a stock roof photo from March. Reviews tab is empty — the 47 Google reviews never made it here.',
  smInstagramScore: 2,
  smInstagramUrl: 'https://www.instagram.com/precisionrooftampa',
  smInstagramEvidence:
    'Instagram is a business account with 41 posts. Last post 11 months ago. Bio is the company name only — no city, no “Free estimate,” no link. Highlights are empty. Competitors post storm-damage carousels the week a storm hits.',
  smYoutubeScore: 1,
  smYoutubeUrl: null,
  smYoutubeEvidence:
    'No YouTube channel under the company name. Homeowners searching “roof leak Tampa” and “hurricane roof repair” get competitor job videos. Precision has job photos on a phone, not a channel.',
  smTiktokScore: 2,
  smTiktokUrl: 'https://www.tiktok.com/@precisionrooftampa',
  smTiktokEvidence:
    'TikTok exists (handle matches). Four videos, last one 7 months ago. No booking link in bio. Storm-search traffic has nowhere to go.',
  smOverallScore: 7,
  smGap1Title: 'Facebook has no estimate door',
  smGap1Evidence:
    'A homeowner who finds Precision on Facebook can like a post. They cannot tap to call, start an estimate, or get a night-time reply. The page is a brochure, not a job-capture door.',
  smGap1Fix:
    'Put tap-to-call + estimate on the page. Turn on missed-message reply. Move the Google reviews onto the page so the proof is where people already are.',
  smGap2Title: 'Instagram went dark 11 months ago',
  smGap2Evidence:
    '41 posts, then silence. Bio has no city and no offer. After a storm, neighbors scroll Instagram for a roofer who looks alive. Precision looks closed.',
  smGap2Fix:
    'One city + offer in the bio. Link to the owned booking path. Post the next completed job the day it is done — not a content calendar, a proof door.',
  smGap3Title: 'No job video where homeowners look',
  smGap3Evidence:
    'No YouTube. TikTok is four old clips with no booking link. Storm and leak searches go to competitors who show the tear-off.',
  smGap3Fix:
    'One owned booking link in every bio. Phone-shot job clips beat a dead channel. The site still has to catch the handoff.',

  status: 'completed',
}
