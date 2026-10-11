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
  /** Trade-specific missed-call cost or conversion stat with source */
  missedCallMath?: { stat: string; source: string }
  /** 2-3 realistic job scenarios for this trade */
  jobExamples?: string[]
  /** Absolute SEO title (core four from the page-keyword map). */
  seoTitle?: string
  metaDescription?: string
  h1?: string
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
    seoTitle: 'Roofing Answering Service + Website | Service Ghost',
    metaDescription:
      'Catch storm and leak calls while you're on a roof. Phone agent, a website you own, and Google profile cleanup, live in 72 business hours.',
    h1: 'Roofers: stop losing storm calls to the next number.',
    primaryKeywords: [
      'missed call answering for roofers',
      'after hours answering for roofing company',
      'lead capture website for roofing contractors',
      'job capture for roofing companies',
    ],
    secondaryKeywords: [
      'Lead capture for roofers',
      'roofing company missed calls',
      'mobile lead capture site roofing',
      'storm lead follow up roofing',
    ],
    missedCallMath: {
      stat: '[[NEED: Average roofing job value or missed call conversion rate]]',
      source: '[[NEED: Industry source for roofing missed call cost]]',
    },
    jobExamples: [
      'A Saturday morning leak call after Friday night storms — homeowner needs a tarp and inspection before more rain hits Monday',
      'A 6pm call from an adjuster-recommended list after hail damage — three other roofers already called back',
      'An insurance deadline estimate request that comes in at 8am while your crew is loading the truck',
    ],
    faqs: [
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
        question: 'What happens to storm calls that come in after hours?',
        answer:
          'The Ghost answers, asks what the damage is and where, writes it up, and sends it to your assigned lead manager by text or CRM alert. Emergency tarps and inspections get written up the same way — no voicemail, no lost jobs.',
      },
      {
        question: 'Can this handle insurance claim volume during storm season?',
        answer:
          'Yes. When your phone floods with leak and claim calls, missed and after-hours calls get answered, written up, and sent to you while crews stay on roofs. Your lead manager decides which jobs to take.',
      },
      {
        question: 'Do you build custom roofing sites or use templates?',
        answer:
          'Ghost System installs a mobile lead-capture site for your business — service pages, inspection request, and forms to your CRM. It is not a 90-day custom rebrand.',
      },
      {
        question: 'Does the Ghost answer every roofing call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: HVAC average service call value or no-heat emergency conversion rate]]',
      source: '[[NEED: HVAC industry source for missed emergency call cost]]',
    },
    jobExamples: [
      'A 9pm no-heat call in January when it's 19 degrees outside — family with kids needs service tonight',
      'A Wednesday afternoon no-AC call that comes in while your techs are finishing a compressor swap — homeowner says it's 86 degrees inside',
      'A Sunday morning furnace quote follow-up from last week that four other contractors already texted back',
    ],
    faqs: [
      {
        question: 'Is this an AI chatbot for HVAC?',
        answer:
          'No. Missed-call text-back, after-hours coverage, and estimate follow-up are wired to your CRM and calendar. Voice stack is chosen for the niche — not a one-size chatbot toy.',
      },
      {
        question: 'What happens when a no-heat call comes in at midnight?',
        answer:
          'The Ghost answers, asks what the system is doing and when it stopped, writes it up, and sends it to your assigned on-call lead manager by text or CRM alert. The homeowner gets confirmation you received it.',
      },
      {
        question: 'Can the Ghost tell a homeowner when a tech will arrive?',
        answer:
          'No. The Ghost collects the job details and hands off by message to your assigned lead manager. Your lead manager or dispatcher decides the schedule and calls the homeowner back.',
      },
      {
        question: 'Does Ghost System work with ServiceTitan or Housecall Pro?',
        answer:
          'Yes. Forms and handoff alerts go to your Service Ghost account, which connects to ServiceTitan, Housecall Pro, and most CRMs. Intake goes where you say.',
      },
      {
        question: 'Do HVAC companies really lose jobs to missed calls?',
        answer:
          '[[NEED: HVAC stat on after-hours call volume or conversion loss]]. Comfort emergencies don't wait for office hours. The second or third contractor who answers gets the job.',
      },
      {
        question: 'How fast can an HVAC capture site go live?',
        answer:
          'Ghost System goes live within 72 business hours of completed intake and access — the website, the phone agent, and the Google profile. If it is not live by then, we keep working free until it is.',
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
    missedCallMath: {
      stat: '[[NEED: Plumbing emergency call value or burst pipe response time advantage]]',
      source: '[[NEED: Plumbing industry source for emergency call conversion]]',
    },
    jobExamples: [
      'A 2am burst pipe under the kitchen sink — water is spraying everywhere and the homeowner shut off the main but needs a plumber now',
      'A Saturday evening sewer backup call before a family dinner — needs same-night or Sunday morning service',
      'A water heater replacement quote that comes in Thursday at 3pm while you're replacing a sump pump — homeowner is comparing three bids',
    ],
    faqs: [
      {
        question: 'Can Ghost System handle emergency plumbing calls?',
        answer:
          'Yes — missed and after-hours calls get answered, written up, and sent to you, not a dead voicemail box, while your capture site stays mobile-first for homeowners calling from the wet floor.',
      },
      {
        question: 'What if the caller needs a plumber right now at 11pm?',
        answer:
          'The Ghost answers, gets the emergency details — what failed, where the water is, whether the main is off — writes it up, and sends it to your assigned on-call lead manager immediately by text or CRM alert.',
      },
      {
        question: 'Does the Ghost handle drain cleaning and water heater calls the same way?',
        answer:
          'Yes. Emergency and scheduled jobs get the same intake path: the Ghost asks what the job is, writes it up, and sends it to your assigned lead manager, who decides priority and follow-up.',
      },
      {
        question: 'Can Ghost System help during a storm surge?',
        answer:
          'Yes. When sewer backup and sump pump calls flood your phone, missed and after-hours calls get answered and written up while you're in crawlspaces. Your lead manager gets every job handed off by message.',
      },
      {
        question: 'Do plumbers need a fancy website or just a capture site?',
        answer:
          'Ghost System builds a mobile lead-capture site for your business — service pages, emergency request, and forms to your CRM. It is not a 90-day custom brand site.',
      },
      {
        question: 'Does the Ghost answer every plumbing call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Electrical emergency call value or panel upgrade average job size]]',
      source: '[[NEED: Electrical contractor industry source for missed call cost]]',
    },
    jobExamples: [
      'A 7pm power outage call — breaker won't reset and the homeowner has a home office that needs power by morning',
      'A Saturday panel upgrade inquiry for an EV charger install — homeowner is comparing bids from three electricians',
      'A generator quote request that comes in Tuesday at noon while you're running wire in an attic — lead came from a storm prep search',
    ],
    faqs: [
      {
        question: 'Does this replace our office admin?',
        answer:
          'No. It covers the leak when nobody can pick up: missed calls, after-hours, and a site that captures the request — so admin time goes to real jobs, not recovering dead leads.',
      },
      {
        question: 'Can the Ghost handle panel and service upgrade calls?',
        answer:
          'Yes. The Ghost asks what the electrical issue is — outage, upgrade, install — writes it up with the property details, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a caller needs an electrician tonight for a safety issue?',
        answer:
          'The Ghost collects the emergency details — what's sparking, smoking, or dead — and hands off by message to your assigned on-call lead manager immediately, so you can decide whether to roll tonight or schedule morning.',
      },
      {
        question: 'Does Ghost System work for commercial electrical contractors?',
        answer:
          'Ghost System is built for owner-led residential and light commercial electrical shops that lose jobs to missed calls and weak mobile capture. Large commercial-only firms are out of scope.',
      },
      {
        question: 'Can this help with EV charger and generator quote volume?',
        answer:
          'Yes. When your phone fills with install inquiries, missed calls get answered, written up, and sent to you while you stay on job sites. Your lead manager follows up and closes the quote.',
      },
      {
        question: 'Does the Ghost answer every electrical call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Restoration average job value or insurance referral close rate]]',
      source: '[[NEED: Restoration industry source]]',
    },
    jobExamples: [
      'A 3am water damage call — washing machine hose burst and the basement is flooding',
      'A Friday evening fire damage referral from an insurance adjuster — needs mitigation start by Monday',
      'A storm damage call Sunday morning after overnight wind took shingles off and rain got into the attic',
    ],
    faqs: [
      {
        question: 'Is Ghost System built for 24/7 restoration?',
        answer:
          'Ghost System covers missed and after-hours paths that answer, write up, and send the job to you, plus a live capture website you own. The stack restoration owners need when every hour of silence costs the job.',
      },
      {
        question: 'Can this handle insurance referral volume?',
        answer:
          'Yes. When adjusters and homeowners call, missed and after-hours calls get answered, intake details captured, and your assigned lead manager gets a handoff by text or CRM alert immediately.',
      },
      {
        question: 'What happens when a mitigation call comes in at 2am?',
        answer:
          'The Ghost answers, asks what happened — water, fire, storm — where the damage is, and whether mitigation started. It writes up the job and sends it to your on-call lead manager by text or CRM alert.',
      },
      {
        question: 'Does the Ghost know restoration terminology like category 3 water?',
        answer:
          'The Ghost asks what happened in plain language and writes it up — your lead manager gets the details and decides category, urgency, and dispatch. Technical classification stays with your crew.',
      },
      {
        question: 'Can Ghost System help when storms create call surges?',
        answer:
          'Yes. When weather floods your phone with water, wind, and mold calls, missed and after-hours calls get answered and written up while your crews are on mitigation jobs.',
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
    missedCallMath: {
      stat: '[[NEED: Garage door service call value or spring replacement conversion rate]]',
      source: '[[NEED: Garage door industry source]]',
    },
    jobExamples: [
      'A 6:30pm broken spring call — homeowner just got home from work and the door won't open, car is stuck inside',
      'A Saturday morning opener replacement inquiry — door opens but won't close, and the homeowner needs it fixed before leaving town Sunday',
      'A Wednesday afternoon same-day service request that comes in while you're finishing an install across town',
    ],
    faqs: [
      {
        question: 'Will this work for a one-truck garage door shop?',
        answer:
          'Yes. Ghost System is built for owner-ops — live capture connected to your Service Ghost account in 72 business hours, plus phone coverage so you stay on installs while jobs still get written up and sent to you.',
      },
      {
        question: 'Can the Ghost handle emergency and scheduled garage door jobs?',
        answer:
          'Yes. The Ghost asks what the problem is — won't open, won't close, broken spring, bad opener — writes it up with urgency, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a caller needs same-day service?',
        answer:
          'The Ghost collects the job details and urgency, writes it up, and hands off by message to your assigned lead manager. Your lead manager decides whether you can fit it in today or schedule tomorrow.',
      },
      {
        question: 'Do garage door companies really lose jobs to voicemail?',
        answer:
          'Broken springs and stuck doors happen when homeowners get home from work — evening and weekend peak times. If your line goes to voicemail, they call the next garage door company that answers.',
      },
      {
        question: 'Does the Ghost answer every garage door call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Pest control service call value or recurring plan close rate]]',
      source: '[[NEED: Pest control industry source]]',
    },
    jobExamples: [
      'An 8pm roach sighting call — homeowner saw them in the kitchen and wants service this week',
      'A Sunday afternoon termite inspection request after a neighbor got treated — homeowner is comparing three bids',
      'A Thursday morning recurring service inquiry that comes in while you're spraying a commercial account',
    ],
    faqs: [
      {
        question: 'Is this only for termite companies?',
        answer:
          'No. General pest, termite, and wildlife exclusion shops that live on the phone get the same Ghost System install — site plus missed-call path connected to your Service Ghost account.',
      },
      {
        question: 'Can the Ghost handle one-time and recurring pest control leads?',
        answer:
          'Yes. The Ghost asks what the pest problem is — ants, roaches, rodents, termites — and whether the homeowner wants one-time treatment or recurring service, writes it up, and sends it to your assigned lead manager.',
      },
      {
        question: 'What if a pest control caller wants a quote over the phone?',
        answer:
          'The Ghost collects the pest type, property size, and urgency, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with pricing and scheduling.',
      },
      {
        question: 'Does Ghost System work for pest control route businesses?',
        answer:
          'Yes. When you're on your route and can't answer, missed calls get written up and sent to you so you can follow up between stops or at the end of the day.',
      },
      {
        question: 'Does the Ghost answer every pest control call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Window replacement average job value or in-home estimate close rate]]',
      source: '[[NEED: Windows and doors industry source]]',
    },
    jobExamples: [
      'A Saturday morning replacement window inquiry — homeowner wants estimates for 12 windows before winter',
      'A Tuesday evening patio door estimate request — old slider is sticking and the homeowner is getting quotes from three companies',
      'A storm window inquiry Thursday afternoon while you're measuring another job — lead came from a referral',
    ],
    faqs: [
      {
        question: 'Do you build us a full marketing site or a capture site?',
        answer:
          'Ghost System is a lead-capture setup for your business — mobile-first forms to CRM — not a 90-day rebrand. If phones are already covered, you can still buy Ghost Care on its own.',
      },
      {
        question: 'Can the Ghost handle in-home estimate requests?',
        answer:
          'Yes. The Ghost asks what windows or doors the homeowner wants replaced, how many, and when they want the estimate, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a window replacement caller wants pricing over the phone?',
        answer:
          'The Ghost collects the project details — window count, size, style — and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing and schedules the in-home measure.',
      },
      {
        question: 'Do window companies need Ghost System or just a better website?',
        answer:
          'If estimate requests come by phone and your site doesn't capture them on mobile, you need both: a mobile capture site plus missed and after-hours answering. Ghost System installs both.',
      },
      {
        question: 'Does the Ghost answer every window and door call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Siding replacement average job value or storm lead close rate]]',
      source: '[[NEED: Siding industry source]]',
    },
    jobExamples: [
      'A Sunday morning hail damage inquiry after Saturday storms — homeowner needs an estimate before the insurance adjuster comes Tuesday',
      'A Friday evening siding replacement quote request for a whole house — homeowner is comparing four bids',
      'A Wednesday afternoon storm damage call that comes in while you're on a ladder — wind tore panels off last night',
    ],
    faqs: [
      {
        question: 'Can this help with storm-season volume?',
        answer:
          'Yes. Capture plus missed-call and after-hours answering paths keep storm leads from dying while crews are on walls and roofs.',
      },
      {
        question: 'Can the Ghost handle insurance siding claims?',
        answer:
          'Yes. The Ghost asks what the storm damage is — hail dents, wind tears, water intrusion — writes it up with photos if the homeowner texts them, and sends it to your assigned lead manager by CRM alert.',
      },
      {
        question: 'What if a siding caller wants a ballpark price over the phone?',
        answer:
          'The Ghost collects the project scope — whole house, one side, storm repair — and property details, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing.',
      },
      {
        question: 'Do siding contractors need this if they already have a website?',
        answer:
          'If your site doesn't capture estimate requests on a homeowner's phone and missed calls go to voicemail, yes. Ghost System installs a mobile capture site plus missed and after-hours answering.',
      },
      {
        question: 'Does the Ghost answer every siding call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Insulation job average value or spray foam estimate close rate]]',
      source: '[[NEED: Insulation industry source]]',
    },
    jobExamples: [
      'A Saturday morning attic insulation quote request — homeowner's cooling bills doubled this summer and they want estimates from three contractors',
      'A Tuesday evening spray foam inquiry for a new shop building — needs the quote by Friday',
      'A Thursday afternoon energy rebate call that comes in while you're spraying a job — lead came from a utility program search',
    ],
    faqs: [
      {
        question: 'Is this for spray foam only?',
        answer:
          'No. Spray foam, attic, and weatherization shops with phone-led demand all fit Ghost System — live lead capture plus phone coverage.',
      },
      {
        question: 'Can the Ghost handle new construction and retrofit insulation calls?',
        answer:
          'Yes. The Ghost asks whether the project is new-build, attic upgrade, or weatherization, collects property details, and sends the job to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if an insulation caller wants pricing over the phone?',
        answer:
          'The Ghost collects square footage, insulation type — blown, batt, spray foam — and project timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with pricing.',
      },
      {
        question: 'Do insulation contractors lose jobs to missed calls?',
        answer:
          'New-build schedules and energy rebate deadlines create urgency. Homeowners and builders call multiple contractors — whoever answers and writes up the quote first gets the job.',
      },
      {
        question: 'Does the Ghost answer every insulation call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Solar install average value or consultation conversion rate]]',
      source: '[[NEED: Solar industry source]]',
    },
    jobExamples: [
      'A Sunday afternoon solar consultation request — homeowner wants to compare quotes from three installers before deciding',
      'A Wednesday evening site survey follow-up from last week — homeowner is ready to move forward but hasn't heard back',
      'A Friday morning battery backup inquiry that comes in while you're on a roof — lead came from a local ad',
    ],
    faqs: [
      {
        question: 'Do you run our solar ads?',
        answer:
          'No. We do not touch ad budgets. Ghost System fixes the leak on the site and phones so the leads you already pay for get written up and sent to you.',
      },
      {
        question: 'Can the Ghost handle solar consultation scheduling?',
        answer:
          'The Ghost collects consultation requests — property details, electric bill range, timeline — writes it up, and sends it to your assigned lead manager by CRM alert. Your lead manager schedules the consult.',
      },
      {
        question: 'What if a solar caller wants pricing over the phone?',
        answer:
          'The Ghost explains that solar pricing needs a site survey, collects property and usage details, writes it up, and hands off by message to your assigned lead manager. Your lead manager schedules the survey.',
      },
      {
        question: 'Do solar installers need this if they have a sales team?',
        answer:
          'If consult requests come by phone and your site doesn't capture them on mobile, yes. Ghost System covers missed calls and after-hours while your sales team is off, plus a mobile capture site.',
      },
      {
        question: 'Does the Ghost answer every solar call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Generator install average job value or outage-driven inquiry conversion rate]]',
      source: '[[NEED: Generator industry source]]',
    },
    jobExamples: [
      'A Saturday night generator inquiry after a 4-hour outage — homeowner wants quotes from three installers by Monday',
      'A Tuesday morning transfer switch estimate request — homeowner already has a generator but needs it wired to the panel',
      'A Thursday afternoon standby generator call that comes in while you're finishing another install — lead came from a storm prep search',
    ],
    faqs: [
      {
        question: 'Does this cover standby and portable generator shops?',
        answer:
          'Yes — any owner-led generator install business that loses jobs to missed calls and a weak mobile capture site.',
      },
      {
        question: 'Can the Ghost handle generator sizing and spec questions?',
        answer:
          'The Ghost asks what the homeowner wants to back up — whole house, essentials, specific circuits — collects property details, and hands off by message to your assigned lead manager. Your lead manager sizes the unit.',
      },
      {
        question: 'What if a generator caller wants pricing over the phone?',
        answer:
          'The Ghost explains that generator pricing needs a site survey, collects home size and backup priorities, writes it up, and sends it to your assigned lead manager by CRM alert. Your lead manager schedules the estimate.',
      },
      {
        question: 'Do generator installers get more calls after storms?',
        answer:
          'Outages create immediate demand. Homeowners call evenings and weekends when power goes out — missed calls go to the next generator company that answers.',
      },
      {
        question: 'Does the Ghost answer every generator call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Tree removal average job value or emergency call close rate]]',
      source: '[[NEED: Tree service industry source]]',
    },
    jobExamples: [
      'A Saturday night storm tree emergency — oak branch fell on the garage roof and the homeowner needs it off before more weather comes',
      'A Monday morning removal quote request — dead tree is leaning toward the house and needs to come down this week',
      'A Thursday afternoon trimming inquiry that comes in while you're up in a bucket truck — HOA compliance deadline is next month',
    ],
    faqs: [
      {
        question: 'Can this help with storm call surges?',
        answer:
          'Yes. Missed-call and after-hours paths plus a live capture site keep storm calls answered and handed off to the assigned lead manager while crews are in the field.',
      },
      {
        question: 'Can the Ghost handle emergency and scheduled tree work?',
        answer:
          'Yes. The Ghost asks what the tree problem is — storm damage, dead tree, trimming, stump — collects property details and urgency, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a tree service caller wants a quote over the phone?',
        answer:
          'The Ghost asks for tree type, size, and location on the property, writes it up with urgency, and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing and schedules the estimate.',
      },
      {
        question: 'Do tree service companies need this if they already have a website?',
        answer:
          'If your site doesn't capture removal and trimming requests on a homeowner's phone and missed calls go to voicemail, yes. Ghost System installs a mobile capture site plus missed and after-hours answering.',
      },
      {
        question: 'Does the Ghost answer every tree service call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Pool service call value or remodel average job size]]',
      source: '[[NEED: Pool and spa industry source]]',
    },
    jobExamples: [
      'A Saturday morning green pool call — homeowner just got back from vacation and the water is algae soup, needs service before a party next weekend',
      'A Tuesday evening pool remodel inquiry — wants to add a spa and resurface, comparing quotes from three contractors',
      'A Friday afternoon pump failure call that comes in while you're vacuuming another pool — water stopped circulating overnight',
    ],
    faqs: [
      {
        question: 'Service routes or remodel — who is this for?',
        answer:
          'Both. If the leak is phones and a weak mobile capture site, Ghost System sets up your website and phone coverage in 72 business hours.',
      },
      {
        question: 'Can the Ghost handle pool service and remodel calls?',
        answer:
          'Yes. The Ghost asks what the pool problem or project is — green water, equipment failure, remodel, new build — collects property and timing details, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a pool caller wants pricing over the phone?',
        answer:
          'The Ghost collects the service issue or remodel scope, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with pricing and schedules the site visit.',
      },
      {
        question: 'Do pool companies need this if they run routes?',
        answer:
          'Yes. When you're on your route and can't answer, missed service and remodel calls get written up and sent to you so you can follow up between stops or at the end of the day.',
      },
      {
        question: 'Does the Ghost answer every pool call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Foundation repair or waterproofing average job value]]',
      source: '[[NEED: Foundation and waterproofing industry source]]',
    },
    jobExamples: [
      'A Sunday morning basement leak call after overnight rain — water is seeping through the foundation wall and the sump pump can't keep up',
      'A Wednesday evening foundation inspection request — cracks in the basement wall and doors are sticking, homeowner wants quotes from three contractors',
      'A Friday afternoon crawlspace waterproofing inquiry that comes in while you're pouring footer — lead came from a referral',
    ],
    faqs: [
      {
        question: 'Is this only for emergency waterproofing?',
        answer:
          'Emergency and planned foundation and waterproofing work both fit — Ghost System covers the capture site and missed-call path so quotes don't die overnight.',
      },
      {
        question: 'Can the Ghost handle foundation and waterproofing calls?',
        answer:
          'Yes. The Ghost asks what the water or foundation problem is — basement leak, cracks, sump pump, crawlspace — collects property details, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a waterproofing caller wants pricing over the phone?',
        answer:
          'The Ghost explains that foundation and waterproofing pricing needs an inspection, collects the problem details and property info, writes it up, and hands off by message to your assigned lead manager. Your lead manager schedules the inspection.',
      },
      {
        question: 'Do foundation contractors get more calls after storms?',
        answer:
          'Heavy rain creates basement leak emergencies. Homeowners call when they see water — evenings, nights, weekends. Missed calls go to the next foundation contractor that answers.',
      },
      {
        question: 'Does the Ghost answer every foundation and waterproofing call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Remodel average job value or design consult close rate]]',
      source: '[[NEED: Remodeling industry source]]',
    },
    jobExamples: [
      'A Saturday morning kitchen remodel inquiry — homeowner wants to gut and rebuild before the holidays, comparing quotes from four contractors',
      'A Tuesday evening bathroom renovation call — small master bath needs a walk-in shower and new tile, budget is around $25k',
      'A Thursday afternoon whole-house remodel follow-up that comes in while you're on a job walk — lead came from a Houzz search',
    ],
    faqs: [
      {
        question: 'We're not an emergency trade — do we still need this?',
        answer:
          'If consults and estimates come by phone and your site doesn't capture a request on mobile, yes. Ghost System is for the leak — not only for burst pipes.',
      },
      {
        question: 'Can the Ghost handle kitchen and bath remodel calls?',
        answer:
          'Yes. The Ghost asks what rooms the homeowner wants to remodel, the scope — cosmetic or gut — and timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a remodel caller wants pricing over the phone?',
        answer:
          'The Ghost collects the project scope, room sizes, and budget range, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back to schedule the design consult.',
      },
      {
        question: 'Do remodeling contractors lose jobs to missed calls?',
        answer:
          'High-ticket remodels have long sales cycles, but the initial contact matters. Homeowners call multiple contractors — whoever responds first and schedules the consult gets the inside track.',
      },
      {
        question: 'Does the Ghost answer every remodeling call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Painting job average value or estimate close rate]]',
      source: '[[NEED: Painting industry source]]',
    },
    jobExamples: [
      'A Saturday morning exterior painting inquiry — whole house needs scraping, priming, and two coats before winter, homeowner is comparing five bids',
      'A Wednesday evening interior painting estimate request — three bedrooms and a living room, wants it done before moving in next month',
      'A Monday afternoon cabinet painting call that comes in while you're on a ladder — kitchen cabinets need refinishing, budget is around $3k',
    ],
    faqs: [
      {
        question: 'Interior and exterior shops?',
        answer:
          'Both. Owner-led painting companies that lose jobs to missed calls and weak mobile capture are the fit.',
      },
      {
        question: 'Can the Ghost handle painting estimate requests?',
        answer:
          'Yes. The Ghost asks what surfaces need painting — interior, exterior, cabinets — how many rooms or square feet, and the timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a painting caller wants pricing over the phone?',
        answer:
          'The Ghost collects the project scope, square footage or room count, and paint preference, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing.',
      },
      {
        question: 'Do painting contractors need this if they already have a website?',
        answer:
          'If your site doesn't capture estimate requests on a homeowner's phone and missed calls go to voicemail, yes. Ghost System installs a mobile capture site plus missed and after-hours answering.',
      },
      {
        question: 'Does the Ghost answer every painting call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Flooring job average value or in-home measure close rate]]',
      source: '[[NEED: Flooring industry source]]',
    },
    jobExamples: [
      'A Saturday afternoon hardwood flooring inquiry — homeowner wants to replace carpet in three bedrooms before moving in, comparing quotes from four stores',
      'A Tuesday evening LVP install request — kitchen, living room, and hallway need new flooring, move-in is in three weeks',
      'A Thursday morning tile flooring call that comes in while you're on a measure — bathroom floor needs replacing after a leak',
    ],
    faqs: [
      {
        question: 'Retail showroom or mobile installer?',
        answer:
          'Either — if the phone and mobile site are the leak, Ghost System sets up your website and inquiry handling and covers missed calls.',
      },
      {
        question: 'Can the Ghost handle flooring measure requests?',
        answer:
          'Yes. The Ghost asks what rooms need flooring, the type — hardwood, LVP, tile, carpet — and the timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a flooring caller wants pricing over the phone?',
        answer:
          'The Ghost collects the flooring type, square footage or room count, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing and schedules the measure.',
      },
      {
        question: 'Do flooring companies lose jobs to missed calls?',
        answer:
          'Move-in deadlines create urgency. Homeowners and landlords call multiple flooring stores — whoever answers and schedules the measure first gets the inside track on the install.',
      },
      {
        question: 'Does the Ghost answer every flooring call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Landscaping job average value or design consult close rate]]',
      source: '[[NEED: Landscaping industry source]]',
    },
    jobExamples: [
      'A Saturday morning landscape design inquiry — homeowner wants a patio, fire pit, and plantings before summer, comparing quotes from three companies',
      'A Wednesday evening lawn care estimate request — new subdivision house needs mowing and fertilization starting next month',
      'A Monday afternoon hardscape call that comes in while your crew is planting — driveway and walkway need pavers, budget is around $15k',
    ],
    faqs: [
      {
        question: 'Lawn care only or design-build?',
        answer:
          'Both. Phone-led landscaping, lawn, and hardscape shops with weak mobile capture are in scope.',
      },
      {
        question: 'Can the Ghost handle landscaping and lawn care calls?',
        answer:
          'Yes. The Ghost asks what the project is — mowing, design, hardscape, plantings — collects property size and timing, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a landscaping caller wants pricing over the phone?',
        answer:
          'The Ghost collects the project scope, lot size or square footage, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing.',
      },
      {
        question: 'Do landscaping companies need this during busy season?',
        answer:
          'Spring and summer flood the phone with design and lawn leads. When crews are on-site all day, missed calls get answered, written up, and sent to you so you can follow up evenings.',
      },
      {
        question: 'Does the Ghost answer every landscaping call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Concrete or paving job average value]]',
      source: '[[NEED: Concrete and paving industry source]]',
    },
    jobExamples: [
      'A Saturday morning driveway inquiry — homeowner wants to replace cracked asphalt with concrete, comparing quotes from four contractors',
      'A Tuesday afternoon patio slab estimate request — backyard needs a 20x20 pad for a pergola, wants it poured before Memorial Day',
      'A Thursday evening sidewalk repair call that comes in while you're finishing a pour — city violation notice, needs fixed in two weeks',
    ],
    faqs: [
      {
        question: 'Residential flatwork or commercial lots?',
        answer:
          'Both fit when the leak is missed calls and a site that doesn't convert on mobile.',
      },
      {
        question: 'Can the Ghost handle concrete and paving calls?',
        answer:
          'Yes. The Ghost asks what needs poured or paved — driveway, patio, sidewalk, parking lot — collects dimensions and timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a concrete caller wants pricing over the phone?',
        answer:
          'The Ghost collects the project type, square footage or dimensions, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing.',
      },
      {
        question: 'Do concrete contractors lose jobs to weather delays?',
        answer:
          'Weather windows create urgency. Homeowners and builders call when conditions are right — missed calls during pour days go to the next concrete contractor that answers.',
      },
      {
        question: 'Does the Ghost answer every concrete and paving call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Fence install average job value]]',
      source: '[[NEED: Fencing industry source]]',
    },
    jobExamples: [
      'A Saturday morning privacy fence inquiry — new subdivision backyard needs a 6-foot wood fence before the housewarming party, comparing quotes from five companies',
      'A Tuesday evening storm repair call — wind knocked down 40 feet of fence last night, needs rebuilt this week',
      'A Thursday afternoon chain-link estimate request that comes in while you're digging post holes — landlord needs a rental property fenced before new tenants move in',
    ],
    faqs: [
      {
        question: 'Wood, vinyl, or iron — does it matter?',
        answer:
          'No. If you take jobs by phone and lose them to voicemail or a weak mobile site, Ghost System is the install.',
      },
      {
        question: 'Can the Ghost handle fence estimate requests?',
        answer:
          'Yes. The Ghost asks what type of fence — wood, vinyl, chain-link, iron — how many linear feet, and the timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if a fence caller wants pricing over the phone?',
        answer:
          'The Ghost collects the fence type, linear footage or yard dimensions, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing.',
      },
      {
        question: 'Do fence companies get more calls in spring?',
        answer:
          'New subdivisions and spring weather create fence inquiry spikes. Homeowners call evenings after work — missed calls go to the next fence company that answers and writes up the quote.',
      },
      {
        question: 'Does the Ghost answer every fence call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Locksmith service call value or lockout close rate]]',
      source: '[[NEED: Locksmith industry source]]',
    },
    jobExamples: [
      'A Friday night lockout call — homeowner locked their keys in the car at a restaurant parking lot, needs service now',
      'A Sunday morning house lockout — elderly homeowner is locked out and sitting on the porch, needs a locksmith within the hour',
      'A Tuesday afternoon rekey request that comes in while you're on another job — new homeowner needs locks changed before moving in Friday',
    ],
    faqs: [
      {
        question: 'Mobile locksmith or shop-based?',
        answer:
          'Mobile-first locksmiths especially. Ghost System covers missed and after-hours answering and a live capture website you own.',
      },
      {
        question: 'Can the Ghost handle emergency lockout calls?',
        answer:
          'Yes. The Ghost asks what the lockout situation is — car, house, business — where the person is, and how urgent, writes it up, and sends it to your assigned on-call lead manager by text or CRM alert immediately.',
      },
      {
        question: 'What if a lockout caller needs service right now?',
        answer:
          'The Ghost collects the lockout details and location, writes it up, and hands off by message to your assigned lead manager instantly. Your lead manager decides whether you can roll now or give an ETA.',
      },
      {
        question: 'Do locksmith companies need this if they're listed on directories?',
        answer:
          'Directories send calls, but if those calls go to voicemail, the job goes to the next locksmith. Ghost System answers missed and after-hours calls so you don't lose emergency jobs to competitors.',
      },
      {
        question: 'Does the Ghost answer every locksmith call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
    missedCallMath: {
      stat: '[[NEED: Appliance repair service call value]]',
      source: '[[NEED: Appliance repair industry source]]',
    },
    jobExamples: [
      'A Wednesday evening washer repair call — machine won't drain and the homeowner has a wet load sitting inside, needs service this week',
      'A Saturday morning refrigerator repair inquiry — fridge stopped cooling overnight and food is warming up, needs same-day or Sunday service',
      'A Monday afternoon dishwasher estimate request that comes in while you're diagnosing another appliance — not draining, homeowner wants it fixed before Thanksgiving',
    ],
    faqs: [
      {
        question: 'Residential only?',
        answer:
          'Residential and light commercial appliance repair shops that live on the phone both fit.',
      },
      {
        question: 'Can the Ghost handle appliance repair scheduling?',
        answer:
          'Yes. The Ghost asks what appliance is broken — washer, dryer, fridge, oven, dishwasher — what it's doing wrong, and the urgency, writes it up, and sends it to your assigned lead manager by text or CRM alert.',
      },
      {
        question: 'What if an appliance repair caller wants same-day service?',
        answer:
          'The Ghost collects the appliance problem and urgency, writes it up, and hands off by message to your assigned lead manager. Your lead manager checks your schedule and calls back with availability.',
      },
      {
        question: 'Do appliance repair companies lose jobs to missed calls?',
        answer:
          'Broken appliances are homeowner emergencies. When dinner is in the oven and it stops working, they call — evenings, nights, weekends. Missed calls go to the next appliance repair company that answers.',
      },
      {
        question: 'Does the Ghost answer every appliance repair call?',
        answer:
          'No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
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
