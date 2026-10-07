import { db } from '@/db'
import { prospects, prospectScorecards } from '@/db/schema'

async function createAdvancedPropTechScorecard() {
  console.log('Creating Advanced Prop Tech scorecard...')

  // Create prospect
  const [prospect] = await db
    .insert(prospects)
    .values({
      name: 'Advanced Prop Tech, LLC',
      niche: 'Access Control / Building Systems',
      city: 'Atlanta',
      address: '8215 Roswell Rd Ste 935, Atlanta GA 30350',
      phone: '(770) 674-0700',
      email: 'weshie@advancedproptech.com',
      websiteUrl: 'https://advancedproptech.com',
      rating: null, // No GBP found
      reviewCount: null,
      yearsOnMap: null,
      hasWebsite: true,
      qualificationScore: 65,
      qualificationTier: 'silver',
      status: 'qualified',
    })
    .returning()

  console.log('Prospect created:', prospect.id)

  // Create scorecard with real measured findings
  const [scorecard] = await db
    .insert(prospectScorecards)
    .values({
      prospectId: prospect.id,
      overallScore: 40,
      recommendedSku: 'Job Capture Launch',
      skuPrice: '$4,997',
      primaryLeak: 'Not showing up when neighbors search for access control or CCTV installation',

      // Job Leak dimensions (7 checks, max 70 points)
      jlSpeedFirstImpression: 3,
      jlSpeedEvidence: 'Website exists at advancedproptech.com but experienced loading issues during testing. Site architecture and performance could not be fully measured. Contact page and services pages are present.',
      
      jlPhoneTapToCall: 6,
      jlPhoneEvidence: 'Phone number (770) 674-0700 is prominently displayed on contact page. Mobile tap-to-call functionality was not directly testable. Multiple other phone numbers found in directory listings: (770) 833-1859 and (470) 470-6964.',
      
      jlBookingFormCapture: 5,
      jlBookingEvidence: 'Contact form present on website with fields for name, email, phone, company, project name, and message. No online scheduling or instant quote tool detected. Form is the only conversion path beyond phone.',
      
      jlAfterHoursMissed: 2,
      jlAfterHoursEvidence: 'No business hours posted on website. No after-hours messaging, chat widget, or missed-call capture detected. Emergency services for access control and security systems likely needed 24/7 but no indication of coverage.',
      
      jlOfferCta: 4,
      jlOfferEvidence: 'Services clearly listed: Access Control, CCTV, IoT, WiFi, Visitor Entry, Audio/Visual, Structured Cabling, Leak Sensors. Generic "Let\'s Talk" CTA but no specific offer, free assessment, or pricing transparency.',
      
      jlOnSiteTrust: 5,
      jlOnSiteTrustEvidence: 'About page present describing expertise in multifamily and commercial real estate. Company founded 2022 (new). LinkedIn shows 3 employees. No visible reviews, testimonials, case studies, or project portfolio on site.',
      
      jlFollowUpTracking: 3,
      jlFollowUpEvidence: 'Contact form submissions likely go to email. No visible CRM integration, lead tracking, or automated follow-up system detected. No evidence of missed-lead recovery or nurture sequences.',

      // Local Dominance dimensions (5 checks, max 30 points)
      ldMapsGbp: 1,
      ldMapsEvidence: 'No Google Business Profile found in search for "Advanced Prop Tech Atlanta" or address search. Not appearing in Google Maps for business name or services. Critical gap for local B2B discovery.',
      
      ldLocalPackKeywords: 2,
      ldLocalPackEvidence: 'Not appearing in local pack for key searches: "access control Atlanta", "CCTV installation Atlanta", "building systems integration Atlanta". Competitors occupy these positions. Website exists but invisible in Google local results.',
      
      ldNapConsistency: 4,
      ldNapEvidence: 'Name: Consistent as "Advanced Prop Tech, LLC" or "Advanced Property Tech Solutions". Address: 8215 Roswell Road, Suite 935, Atlanta, GA 30350 confirmed across sources. Phone: THREE different numbers found - (770) 674-0700 (website), (770) 833-1859 (Highwire), (470) 470-6964 (LinkedIn). Phone inconsistency hurts Google trust.',
      
      ldServiceGeoPages: 3,
      ldServiceGeoEvidence: 'Services clearly documented but no Atlanta-specific, Sandy Springs-specific, or Georgia service area pages. No "Access Control in Atlanta" or neighborhood landing pages to capture geo + service searches.',
      
      ldReviewVolumeVsMarket: 2,
      ldReviewEvidence: 'No Google reviews found (no GBP). No testimonials or reviews visible on website. LinkedIn shows 213 followers but no review volume. Founded 2022, so limited review history expected but still a gap vs established competitors.',

      // Timer chips - using what we know
      timer1Name: 'Maps',
      timer1Num: '0',
      timer1Hint: 'Google listing',
      
      timer2Name: 'Phone',
      timer2Num: '3',
      timer2Hint: 'numbers listed',
      
      timer3Name: 'Reviews',
      timer3Num: '0',
      timer3Hint: 'found online',

      status: 'completed',
    })
    .returning()

  console.log('Scorecard created:', scorecard.id)
  console.log('\nAccess scorecard at:')
  console.log(`/scorecard/${prospect.id}`)
  
  return { prospect, scorecard }
}

createAdvancedPropTechScorecard()
  .then(() => {
    console.log('\n✅ Done')
    process.exit(0)
  })
  .catch((err) => {
    console.error('❌ Error:', err)
    process.exit(1)
  })
