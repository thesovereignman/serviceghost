/**
 * pSEO trade catalog — Tier A/B niches that share missed/after-hours + weak mobile capture.
 * Primary keywords are what owners type; pages answer them without thin city spam.
 */

export type TradeTier = 'A' | 'B' | 'core'

export type Trade = {
  slug: string
  name: string
  plural: string
  tier: TradeTier
  /** Owner-language label for H1 */
  headlineNoun: string
  /** What dies when the phone / site leaks */
  leakExamples: [string, string, string]
  /** After-hours / urgency angle */
  urgency: string
  /** Primary search phrases (intent clusters) */
  primaryKeywords: string[]
  /** Supporting / long-tail */
  secondaryKeywords: string[]
  /** AEO question → short answer seeds */
  faqs: { question: string; answer: string }[]
  /** Absolute SEO title (core four from the page-keyword map). */
  seoTitle?: string
  metaDescription?: string
  h1?: string
  /** Optional trade-specific hero image (4:5 aspect ratio) */
  heroImage?: string
  heroAlt?: string
  /** Optional trade-specific detail image (4:3 aspect ratio) */
  detailImage?: string
  detailAlt?: string
}

export const TRADES: Trade[] = [
  // —— Core (original ICP) ——
  {
    slug: 'roofing',
    name: 'Roofing',
    plural: 'roofers',
    tier: 'core',
    headlineNoun: 'roofing companies',
    leakExamples: [
      'Storm and leak calls that hit while crews are on a roof',
      'After-hours emergency texts that go to voicemail',
      'Mobile sites that can't request an inspection from the driveway',
    ],
    urgency: 'Weather and insurance windows don't wait for office hours.',
    seoTitle: 'AI Receptionist & Answering Service for Roofers | Service Ghost',
    metaDescription:
      'AI receptionist for roofing companies: storm and leak calls answered, written up, and sent to you. Plus a site you own. Live in 72 business hours.',
    h1: 'Roofers: an AI receptionist that catches storm calls you can't.',
    heroImage: '/daylight/img/trades/roofing-hero.jpg',
    heroAlt:
      'Roofer tied off on a shingle roof driving a coil nailer while his phone rings in a holster on his hip — the missed call an AI receptionist for roofing companies answers',
    detailImage: '/daylight/img/trades/roofing-detail.jpg',
    detailAlt:
      'Coil roofing nailer on an asphalt shingle course with an unanswered call lit on the roofer's belt',
    primaryKeywords: [
      'ai receptionist for roofing companies',
      'roofing answering service',
      'roofing ai receptionist',
      'roofing contractor website',
    ],
    secondaryKeywords: [
      'storm season call overflow',
      'how do roofers handle after hours calls',
      'Lead capture for roofers',
      'roofing company missed calls',
      'mobile lead capture site roofing',
      'storm lead follow up roofing',
    ],
    faqs: [
      {
        question: 'Is there an AI receptionist built for roofing companies?',
        answer:
          'Yes. Ghost System is an AI receptionist built for roofers: storm and leak calls answered, written up, and sent to you, plus a website you own and a Google profile that works. Live in 72 business hours.',
      },
      {
        question: 'Do roofers need Ghost System or just an answering service?',
        answer:
          'An answering service takes a message. Ghost System installs a mobile lead-capture website you own plus missed-call and after-hours paths that write the job up and send it to you — so storm and leak jobs don't die in voicemail.',
      },
      {
        question: 'How fast can a roofing capture site go live?',
        answer:
          'Ghost System goes live in 72 business hours of intake and access, or we work free until it is.',
      },
      {
        question: 'How much does a roofing answering service cost?',
        answer:
          'Ghost System is $4,997 (month 1 of Ghost Care included), live in 72 business hours. Then Ghost Care is $497/mo or $4,970/yr, no contract.',
      },
      {
        question: 'How do roofers handle calls during storm season?',
        answer:
          'Most roofers lose storm calls to voicemail when crews are on roofs. Ghost System answers those calls, writes them up, and sends the details to your lead manager — so storm jobs don't go to the next number.',
      },
    ],
  },
  {
    slug: 'hvac',
    name: 'HVAC',
    plural: 'HVAC contractors',
    tier: 'core',
    headlineNoun: 'HVAC companies',
    leakExamples: [
      'No-cool / no-heat calls after 5pm',
      'Estimate follow-ups that never get a second touch',
      'Mobile forms that drop before a service request is sent',
    ],
    urgency: 'Comfort emergencies peak nights and weekends — when owners are still on service calls.',
    seoTitle: 'HVAC Answering Service + Website | Service Ghost',
    metaDescription:
      'No-heat and no-AC calls answered 24/7, a website you own, and a Google profile that works. Live in 72 business hours or we work free.',
    h1: 'HVAC companies: missed and after-hours calls get answered.',
    primaryKeywords: [
      'after hours answering service for HVAC contractors',
      'missed call text back HVAC',
      'lead capture website for HVAC company',
      'job capture for HVAC',
    ],
    secondaryKeywords: [
      'Lead capture for HVAC',
      'HVAC lead capture website mobile',
      'after hours HVAC dispatch answering',
    ],
    faqs: [
      {
        question: 'Is this an AI chatbot for HVAC?',
        answer:
          'No. Missed-call text-back, after-hours coverage, and estimate follow-up are wired to your CRM and calendar. Voice stack is chosen for the niche — not a one-size chatbot toy.',
      },
    ],
  },
  {
    slug: 'plumbing',
    name: 'Plumbing',
    plural: 'plumbers',
    tier: 'core',
    headlineNoun: 'plumbing companies',
    leakExamples: [
      'Burst pipe and drain emergencies after hours',
      'Water heater quote requests that sit cold',
      'Sites that don't work on a homeowner's phone at 9pm',
    ],
    urgency: 'Water damage clocks start the moment the call is missed.',
    seoTitle: 'Plumbing Answering Service + Website | Service Ghost',
    metaDescription:
      'Answer emergency and after-hours plumbing calls, write them up, and send them to you. Website and Google profile included. Live in 72 hours.',
    h1: 'Plumbers: burst-pipe calls answered, written up, and sent to you.',
    primaryKeywords: [
      'lead capture website for plumbing company',
      'missed calls plumbing business',
      'after hours plumbing answering',
      'job capture for plumbers',
    ],
    secondaryKeywords: [
      'Lead capture for plumbers',
      'mobile plumbing lead capture site',
      'emergency plumbing lead capture',
    ],
    faqs: [
      {
        question: 'Can Ghost System handle emergency plumbing calls?',
        answer:
          'Yes — missed and after-hours calls get answered, written up, and sent to you, not a dead voicemail box, while your capture site stays mobile-first for homeowners calling from the wet floor.',
      },
    ],
  },
  {
    slug: 'electrical',
    name: 'Electrical',
    plural: 'electricians',
    tier: 'core',
    headlineNoun: 'electrical contractors',
    leakExamples: [
      'Panel and outage calls nights and weekends',
      'EV charger / generator quote forms that never convert',
      'Desktop-only contractor sites on mobile search',
    ],
    urgency: 'Safety and power-loss jobs don't schedule themselves from voicemail.',
    seoTitle: 'Electrician Answering Service + Website | Service Ghost',
    metaDescription:
      'A phone agent for missed and after-hours calls, a website you own, and a Google profile that works. Live in 72 business hours or we work free.',
    h1: 'Electricians: every call answered, even with your hands in a panel.',
    primaryKeywords: [
      'missed call answering for electricians',
      'lead capture website electrical contractor',
      'after hours electrician answering',
      'job capture for electrical companies',
    ],
    secondaryKeywords: [
      'Lead capture for electricians',
      'EV charger estimate website',
      'generator install lead capture',
    ],
    faqs: [
      {
        question: 'Does this replace our office admin?',
        answer:
          'No. It covers the leak when nobody can pick up: missed calls, after-hours, and a site that captures the request — so admin time goes to real jobs, not recovering dead leads.',
      },
    ],
  },

  // —— Tier A ——
  {
    slug: 'restoration',
    name: 'Restoration',
    plural: 'restoration companies',
    tier: 'A',
    headlineNoun: 'water, fire, and storm restoration companies',
    leakExamples: [
      'Water mitigation calls at 2am',
      'Insurance referral leads that need instant response',
      'Mobile sites that can't start a claim intake',
    ],
    urgency: 'Mitigation SLAs punish every unanswered ring.',
    primaryKeywords: [
      'missed call text back for restoration company',
      'after hours answering water damage restoration',
      'lead capture website restoration contractor',
      'job capture for restoration companies',
    ],
    secondaryKeywords: [
      'storm restoration answering system',
      'fire restoration missed calls',
      'Lead capture for restoration',
    ],
    faqs: [
      {
        question: 'Is Ghost System built for 24/7 restoration?',
        answer:
          'Ghost System covers missed and after-hours paths that answer, write up, and send the job to you, plus a live capture website you own. The stack restoration owners need when every hour of silence costs the job.',
      },
    ],
  },
  {
    slug: 'garage-doors',
    name: 'Garage doors',
    plural: 'garage door companies',
    tier: 'A',
    headlineNoun: 'garage door companies',
    leakExamples: [
      'Spring and opener emergencies after work',
      'Same-day service requests that hit voicemail',
      'Thin brochure sites with no mobile request path',
    ],
    urgency: 'Stuck doors and broken springs are evening-peak jobs.',
    primaryKeywords: [
      'missed calls garage door company',
      'after hours garage door answering',
      'lead capture website garage door',
      'Lead capture for garage door company',
    ],
    secondaryKeywords: [
      'garage door same day lead capture site',
      'job capture garage door contractors',
    ],
    faqs: [
      {
        question: 'Will this work for a one-truck garage door shop?',
        answer:
          'Yes. Ghost System is built for owner-ops — live capture connected to your customer account in 72 business hours, plus phone coverage so you stay on installs while jobs still get written up and sent to you.',
      },
    ],
  },
  {
    slug: 'pest-control',
    name: 'Pest control',
    plural: 'pest control companies',
    tier: 'A',
    headlineNoun: 'pest control companies',
    leakExamples: [
      'Same-week pest sightings that call after dinner',
      'Recurring service quotes that never get a text-back',
      'Mobile forms that abandon before the address is saved',
    ],
    urgency: 'Homeowners call when they see the bug — not during your route window.',
    primaryKeywords: [
      'missed calls pest control business',
      'lead capture website pest control',
      'after hours pest control answering',
      'job capture for pest control',
    ],
    secondaryKeywords: [
      'Lead capture for pest control',
      'pest control mobile lead capture site',
    ],
    faqs: [
      {
        question: 'Is this only for termite companies?',
        answer:
          'No. General pest, termite, and wildlife exclusion shops that live on the phone get the same Ghost System install — site + missed-call path connected to your customer account.',
      },
    ],
  },
  {
    slug: 'windows-doors',
    name: 'Windows & doors',
    plural: 'window and door companies',
    tier: 'A',
    headlineNoun: 'window and door companies',
    leakExamples: [
      'In-home estimate requests after showroom hours',
      'Storm-window and replacement leads that go cold',
      'Desktop catalogs that don't capture a request on mobile',
    ],
    urgency: 'High-ticket estimate demand spikes evenings and weekends in growth suburbs.',
    primaryKeywords: [
      'mobile lead capture site for windows and doors company',
      'lead capture website window replacement',
      'missed calls door and window contractors',
      'job capture windows and doors',
    ],
    secondaryKeywords: [
      'Lead capture for window companies',
      'after hours window estimate answering',
    ],
    faqs: [
      {
        question: 'Do you build us a full marketing site or a capture site?',
        answer:
          'Ghost System is a lead-capture setup for your business — mobile-first forms to CRM — not a 90-day rebrand. If phones are already covered, you can still buy Ghost Care on its own.',
      },
    ],
  },
  {
    slug: 'siding',
    name: 'Siding',
    plural: 'siding contractors',
    tier: 'A',
    headlineNoun: 'siding contractors',
    leakExamples: [
      'Storm and hail siding leads nights and weekends',
      'Estimate follow-ups that never leave the inbox',
      'Weak mobile capture on insurance-driven traffic',
    ],
    urgency: 'Storm seasons fill the phone — and punish slow follow-up.',
    primaryKeywords: [
      'lead capture website siding contractor',
      'missed calls siding company',
      'job capture for siding contractors',
      'after hours siding estimate answering',
    ],
    secondaryKeywords: ['Lead capture for siding companies', 'storm siding lead follow up'],
    faqs: [
      {
        question: 'Can this help with storm-season volume?',
        answer:
          'Yes. Capture + missed-call / after-hours answering paths keep storm leads from dying while crews are on roofs and walls.',
      },
    ],
  },
  {
    slug: 'insulation',
    name: 'Insulation',
    plural: 'insulation contractors',
    tier: 'A',
    headlineNoun: 'insulation and energy contractors',
    leakExamples: [
      'Attic and spray-foam quote requests after hours',
      'Energy-rebate leads that need a fast write-up',
      'Sites that don't convert on a homeowner's phone',
    ],
    urgency: 'New-build and retrofit demand in boom metros rewards whoever answers first.',
    primaryKeywords: [
      'lead capture website insulation company',
      'missed calls spray foam contractor',
      'job capture for insulation contractors',
      'mobile insulation estimate capture',
    ],
    secondaryKeywords: ['Lead capture for insulation', 'attic insulation after hours answering'],
    faqs: [
      {
        question: 'Is this for spray foam only?',
        answer:
          'No. Spray foam, attic, and weatherization shops with phone-led demand all fit Ghost System — live lead capture plus phone coverage.',
      },
    ],
  },
  {
    slug: 'solar',
    name: 'Solar',
    plural: 'solar installers',
    tier: 'A',
    headlineNoun: 'solar and home-energy installers',
    leakExamples: [
      'Consultation requests that hit after the sales floor closes',
      'Site-survey follow-ups that stall',
      'Lead forms that don't sync to a real calendar',
    ],
    urgency: 'High-ticket consults die when the first response is slow.',
    primaryKeywords: [
      'DFY website for solar installers',
      'lead capture website solar company',
      'missed calls solar installers',
      'job capture for solar contractors',
    ],
    secondaryKeywords: [
      'Lead capture for solar companies',
      'solar consultation lead capture mobile',
    ],
    faqs: [
      {
        question: 'Do you run our solar ads?',
        answer:
          'No. We do not touch ad budgets. Ghost System fixes the leak on the site and phones so the leads you already pay for get written up and sent to you.',
      },
    ],
  },
  {
    slug: 'generators',
    name: 'Generators',
    plural: 'generator installers',
    tier: 'A',
    headlineNoun: 'generator and backup-power companies',
    leakExamples: [
      'Outage-driven generator inquiries after storms',
      'Transfer-switch quotes that never get a callback',
      'Mobile sites that can't request a site survey',
    ],
    urgency: 'Outage spikes are pure after-hours demand.',
    primaryKeywords: [
      'missed calls generator company',
      'lead capture website generator install',
      'after hours generator answering',
      'job capture for generator contractors',
    ],
    secondaryKeywords: ['Lead capture for generator dealers', 'backup power estimate capture'],
    faqs: [
      {
        question: 'Does this cover standby and portable generator shops?',
        answer:
          'Yes — any owner-led generator install business that loses jobs to missed calls and a weak mobile capture site.',
      },
    ],
  },
  {
    slug: 'tree-service',
    name: 'Tree service',
    plural: 'tree service companies',
    tier: 'A',
    headlineNoun: 'tree service and arborist companies',
    leakExamples: [
      'Storm tree emergencies after hours',
      'Removal quotes that go unanswered while crews are aloft',
      'Sites that don't capture a request from a phone in the driveway',
    ],
    urgency: 'Storms create same-day demand — voicemail loses to whoever answers.',
    primaryKeywords: [
      'missed calls tree service',
      'after hours tree removal answering',
      'lead capture website tree service',
      'job capture for tree companies',
    ],
    secondaryKeywords: ['Lead capture for tree service', 'storm tree emergency answering'],
    faqs: [
      {
        question: 'Can this help with storm call surges?',
        answer:
          'Yes. Missed-call and after-hours paths plus a live capture site keep storm calls answered and handed off to the assigned lead manager while crews are in the field.',
      },
    ],
  },
  {
    slug: 'pool-spa',
    name: 'Pool & spa',
    plural: 'pool and spa companies',
    tier: 'A',
    headlineNoun: 'pool and spa contractors',
    leakExamples: [
      'Service and remodel inquiries evenings and weekends',
      'Equipment failure calls that hit voicemail',
      'Brochure sites with no mobile request path',
    ],
    urgency: 'Seasonal peaks and equipment failures don't respect office hours.',
    primaryKeywords: [
      'missed calls pool service company',
      'lead capture website pool contractor',
      'job capture for pool and spa',
      'after hours pool answering',
    ],
    secondaryKeywords: ['Lead capture for pool companies', 'pool remodel estimate capture'],
    faqs: [
      {
        question: 'Service routes or remodel — who is this for?',
        answer:
          'Both. If the leak is phones and a weak mobile capture site, Ghost System sets up your website and phone coverage in 72 business hours.',
      },
    ],
  },
  {
    slug: 'foundation-waterproofing',
    name: 'Foundation & waterproofing',
    plural: 'foundation and waterproofing contractors',
    tier: 'A',
    headlineNoun: 'foundation and waterproofing companies',
    leakExamples: [
      'Basement leak calls during and after storms',
      'Inspection requests that die overnight',
      'High-ticket estimate forms that don't work on mobile',
    ],
    urgency: 'Water in the basement makes every unanswered call expensive.',
    primaryKeywords: [
      'missed calls waterproofing company',
      'lead capture website foundation repair',
      'job capture foundation contractors',
      'after hours basement waterproofing answering',
    ],
    secondaryKeywords: ['Lead capture for foundation repair', 'crawlspace waterproofing lead capture'],
    faqs: [
      {
        question: 'Is this only for emergency waterproofing?',
        answer:
          'Emergency and planned foundation/waterproofing work both fit — Ghost System covers the capture site and missed-call path so quotes don't die overnight.',
      },
    ],
  },

  // —— Tier B ——
  {
    slug: 'remodeling',
    name: 'Remodeling',
    plural: 'remodeling contractors',
    tier: 'B',
    headlineNoun: 'remodeling and renovation companies',
    leakExamples: [
      'Kitchen and bath consult requests after showroom hours',
      'Design-lead follow-ups that stall for days',
      'Portfolio sites that don't capture a consult on mobile',
    ],
    urgency: 'High-ticket consults go to whoever responds first.',
    primaryKeywords: [
      'lead capture website remodeling contractor',
      'missed calls general contractor remodel',
      'job capture for remodeling companies',
      'mobile remodel consultation capture',
    ],
    secondaryKeywords: ['Lead capture for remodelers', 'kitchen remodel lead capture'],
    faqs: [
      {
        question: 'We're not an emergency trade — do we still need this?',
        answer:
          'If consults and estimates come by phone and your site doesn't capture a request on mobile, yes. Ghost System is for the leak — not only for burst pipes.',
      },
    ],
  },
  {
    slug: 'painting',
    name: 'Painting',
    plural: 'painting contractors',
    tier: 'B',
    headlineNoun: 'painting contractors',
    leakExamples: [
      'Interior/exterior estimate requests evenings',
      'Quote follow-ups that never get a text-back',
      'Gallery sites with no mobile capture',
    ],
    urgency: 'Seasonal painting demand rewards a fast write-up, not pretty portfolios alone.',
    primaryKeywords: [
      'lead capture website painting contractor',
      'missed calls painting company',
      'job capture for painters',
      'mobile painting estimate capture',
    ],
    secondaryKeywords: ['Lead capture for painters', 'after hours painting quotes'],
    faqs: [
      {
        question: 'Interior and exterior shops?',
        answer:
          'Both. Owner-led painting companies that lose jobs to missed calls and weak mobile capture are the fit.',
      },
    ],
  },
  {
    slug: 'flooring',
    name: 'Flooring',
    plural: 'flooring companies',
    tier: 'B',
    headlineNoun: 'flooring companies',
    leakExamples: [
      'Measure and install requests after store hours',
      'Showroom leads that never get a callback',
      'Catalog sites that don't capture a request on a phone',
    ],
    urgency: 'Move-in and remodel timelines punish slow first response.',
    primaryKeywords: [
      'lead capture website flooring company',
      'missed calls flooring contractor',
      'job capture for flooring companies',
      'mobile flooring estimate capture',
    ],
    secondaryKeywords: ['Lead capture for flooring stores', 'hardwood flooring lead capture'],
    faqs: [
      {
        question: 'Retail showroom or mobile installer?',
        answer:
          'Either — if the phone and mobile site are the leak, Ghost System sets up your website and inquiry handling and covers missed calls.',
      },
    ],
  },
  {
    slug: 'landscaping',
    name: 'Landscaping',
    plural: 'landscaping companies',
    tier: 'B',
    headlineNoun: 'landscaping and lawn companies',
    leakExamples: [
      'Design and lawn leads that call while crews are on-site',
      'Seasonal quote requests nights and weekends',
      'Weak mobile sites in new-construction suburbs',
    ],
    urgency: 'Spring and storm seasons flood the phone.',
    primaryKeywords: [
      'after hours calls landscaping business',
      'lead capture website landscaping company',
      'missed calls lawn care business',
      'job capture for landscapers',
    ],
    secondaryKeywords: ['Lead capture for landscaping', 'lawn care mobile lead capture'],
    faqs: [
      {
        question: 'Lawn care only or design-build?',
        answer:
          'Both. Phone-led landscaping, lawn, and hardscape shops with weak mobile capture are in scope.',
      },
    ],
  },
  {
    slug: 'concrete-paving',
    name: 'Concrete & paving',
    plural: 'concrete and paving contractors',
    tier: 'B',
    headlineNoun: 'concrete and paving companies',
    leakExamples: [
      'Driveway and flatwork quotes after hours',
      'Builder and homeowner leads that go cold',
      'Sites that don't capture a job address on mobile',
    ],
    urgency: 'Weather windows and builder schedules reward a fast write-up.',
    primaryKeywords: [
      'lead capture website concrete contractor',
      'missed calls paving company',
      'job capture for concrete companies',
      'mobile concrete estimate capture',
    ],
    secondaryKeywords: ['Lead capture for concrete contractors', 'asphalt paving lead capture'],
    faqs: [
      {
        question: 'Residential flatwork or commercial lots?',
        answer:
          'Both fit when the leak is missed calls and a site that doesn't convert on mobile.',
      },
    ],
  },
  {
    slug: 'fencing',
    name: 'Fencing',
    plural: 'fence companies',
    tier: 'B',
    headlineNoun: 'fence companies',
    leakExamples: [
      'Fence estimate requests evenings in new subdivisions',
      'Storm repair calls that hit voicemail',
      'Thin sites with no request path',
    ],
    urgency: 'New-build metros create evening estimate demand.',
    primaryKeywords: [
      'lead capture website fence company',
      'missed calls fencing contractor',
      'job capture for fence companies',
      'mobile fence estimate capture',
    ],
    secondaryKeywords: ['Lead capture for fence companies', 'after hours fence quotes'],
    faqs: [
      {
        question: 'Wood, vinyl, or iron — does it matter?',
        answer:
          'No. If you take jobs by phone and lose them to voicemail or a weak mobile site, Ghost System is the install.',
      },
    ],
  },
  {
    slug: 'locksmith',
    name: 'Locksmith',
    plural: 'locksmiths',
    tier: 'B',
    headlineNoun: 'locksmith companies',
    leakExamples: [
      'Lockout calls nights and weekends',
      'Rekey and access jobs that need an instant write-up',
      'Directory-dependent shops with no owned capture site',
    ],
    urgency: 'Lockouts are pure after-hours, first-to-answer jobs.',
    primaryKeywords: [
      'missed calls locksmith business',
      'after hours locksmith answering',
      'lead capture website locksmith',
      'job capture for locksmiths',
    ],
    secondaryKeywords: ['Lead capture for locksmiths', 'mobile locksmith lead capture site'],
    faqs: [
      {
        question: 'Mobile locksmith or shop-based?',
        answer:
          'Mobile-first locksmiths especially. Ghost System covers missed/after-hours answering and a live capture website you own.',
      },
    ],
  },
  {
    slug: 'appliance-repair',
    name: 'Appliance repair',
    plural: 'appliance repair companies',
    tier: 'B',
    headlineNoun: 'appliance repair companies',
    leakExamples: [
      'Same-week repair requests after dinner',
      'Booking links that don't work on mobile',
      'Missed calls while techs are on prior jobs',
    ],
    urgency: 'Broken appliances create evening call spikes.',
    primaryKeywords: [
      'missed calls appliance repair',
      'lead capture website appliance repair',
      'job capture appliance repair company',
      'mobile appliance repair lead capture',
    ],
    secondaryKeywords: ['Lead capture for appliance repair', 'after hours appliance service answering'],
    faqs: [
      {
        question: 'Residential only?',
        answer:
          'Residential and light commercial appliance repair shops that live on the phone both fit.',
      },
    ],
  },
]

export function getTrade(slug: string): Trade | undefined {
  return TRADES.find((t) => t.slug === slug)
}

export function tradePath(slug: string): string {
  return `/for/${slug}`
}

export function tradesByTier(tier: TradeTier | 'all' = 'all'): Trade[] {
  if (tier === 'all') return TRADES
  return TRADES.filter((t) => t.tier === tier)
}
