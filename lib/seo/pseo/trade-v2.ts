import { MORE_TRADES_V2 } from './trade-v2-more'
import { getTrade } from './trades'

/**
 * Trade page template v2: per-trade copy for the conversion layout in
 * components/trade-v2. Only trades listed here use v2; every other slug keeps
 * the Daylight trade template.
 *
 * Rules for this file: no em or en dashes, no arrows, no invented numbers,
 * customers or reviews. Example calls are illustrations and are labelled so.
 * Prices must match the pricing page (Ghost System $4,997, Ghost Care $497/mo).
 */

export type TradeV2Mode = 'emergency' | 'estimate'

export type TradeV2CallType = {
  kind: 'Emergency' | 'Urgent' | 'Service' | 'Inspection' | 'Estimate'
  examples: string
  ghost: string
}

export type TradeV2 = {
  slug: string
  name: string
  /** emergency: lead with the urgent call. estimate: lead with first response and follow-up. */
  mode: TradeV2Mode
  seoTitle: string
  metaDescription: string
  eyebrow: string
  /** Category H1, 8 words or fewer, naming the trade. */
  h1: string
  /** The trade-specific promise shown under the H1. */
  hook: string
  lede: string
  hero: { src: string; alt: string; position?: string }
  scene: { src: string; alt: string; position?: string }
  sampleCall: { time: string; label: string; rows: [string, string][] }
  answerQuestion: string
  answer: string
  leaksHeading: string
  leaks: string[]
  leaksNote: string
  callTypes: TradeV2CallType[]
  asksIntro: string
  asks: string[]
  season: { eyebrow: string; heading: string; body: string[] }
  estimate: { heading: string; body: string[] }
  getCards: { title: string; body: string }[]
  examples: { when: string; call: string; ghost: string }[]
  faqs: { question: string; answer: string }[]
  closer: string
  related: { href: string; label: string }[]
}

const PRICE_FAQ = (trade: string) => ({
  question: `How much does it cost for ${trade} companies?`,
  answer:
    'Ghost System is $4,997 one time, with month 1 of Ghost Care included, live in 72 business hours after intake and access. Then Ghost Care is $497/mo or $4,970/yr, no contract.',
})

const HANDOFF = 'by text, Slack, email or CRM alert'

const FIRST_FOUR: TradeV2[] = [
  {
    slug: 'roofing',
    name: 'Roofing',
    mode: 'emergency',
    seoTitle: 'Roofing Answering Service + Website | Service Ghost',
    metaDescription:
      'Storm and leak calls answered while your crew is on a roof, written up and sent to you. Ghost System gives roofers a website they own and phone coverage. Free Job Leak Scorecard to start.',
    eyebrow: 'Roofing answering service + website',
    h1: 'Answering service for roofers',
    hook: 'Roofers: stop losing storm calls to the next number.',
    lede: 'When a storm rolls through, the leak calls come while your crew is on a roof. The Ghost answers the ones you miss, gets the address and what is leaking, and sends it to you.',
    hero: {
      src: '/daylight/img/trades/roofing/roofing-hero.jpg',
      alt: 'Roofer kneeling on a shingle roof after a storm, rolling out a tarp, phone lit beside him',
      position: '50% 40%',
    },
    scene: {
      src: '/daylight/img/trades/roofing/roofing-scene.jpg',
      alt: 'Homeowner at night holding a bucket under a water stain on the ceiling, phone to her ear',
      position: '50% 35%',
    },
    sampleCall: {
      time: '7:12 AM',
      label: 'Active leak',
      rows: [
        ['Problem', 'Water through the ceiling after last night\u2019s wind'],
        ['Where', 'Upstairs bedroom, back slope'],
        ['Claim open', 'Not yet'],
        ['Sent to', 'Your lead manager, by text'],
      ],
    },
    answerQuestion: 'What does an answering service for roofing companies do?',
    answer: `An answering service for roofing companies picks up the calls you can't: the leak call during a tear-off, the hail inspection request at 8 PM, the replacement quote while you're on a ladder. It finds out what is leaking and where, and sends the details to your assigned lead manager ${HANDOFF}, instead of voicemail.`,
    leaksHeading: 'Where roofing calls leak',
    leaks: [
      'Leak calls that ring out while the crew is on a roof',
      'Inspection requests after hail that sit until Monday',
      'Replacement quotes that go cold while the homeowner collects bids',
      'A Google profile that sends the storm call to the next roofer',
    ],
    leaksNote:
      "The homeowner with a bucket under the ceiling calls the next roofer on the list. Most won't leave a voicemail. It's not a work ethic problem. It's a phone problem.",
    callTypes: [
      {
        kind: 'Emergency',
        examples: 'Active leak, tarp needed, tree on the roof.',
        ghost: 'Answered when you miss it or after hours. Address and what is leaking taken. Sent to your lead manager right away.',
      },
      {
        kind: 'Inspection',
        examples: 'Hail or wind damage, missing shingles, flashing.',
        ghost: 'Written up with the address and the damage, and sent to your lead manager for the next inspection slot.',
      },
      {
        kind: 'Estimate',
        examples: 'Full replacement, insurance claim estimate, gutters.',
        ghost: "Estimate request written up and followed up so the quote doesn't go cold.",
      },
    ],
    asksIntro:
      'The first minute decides whether it is a tarp tonight or an inspection this week. The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.',
    asks: [
      'Name and a callback number',
      'Is water coming in right now, and where?',
      'Storm damage, or age and wear?',
      'Is an insurance claim open?',
      'Address and the best time for an inspection',
    ],
    season: {
      eyebrow: 'Storm season',
      heading: 'Storm season for roofers',
      body: [
        'The day after hail or high wind brings more calls than one crew can take. Every one that rings out is a homeowner calling the next number on Google.',
        "The Ghost answers those calls the same way at 7 AM as at 7 PM. It gets the address and the damage, writes up what can wait, and sends what can't to your lead manager.",
      ],
    },
    estimate: {
      heading: 'Replacement quote follow-up',
      body: [
        'A full replacement is real money, and the homeowner usually gets two or three bids. The roofer who responds first, and follows up, gets a fair shot at the job.',
        'Replacement and claim estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box.',
      ],
    },
    getCards: [
      { title: 'Phone agent on your lines', body: 'Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details.' },
      { title: 'A website you own', body: 'Built for a homeowner on a phone. A clear call button, service pages, and an inspection request form. Forms go to your CRM.' },
      { title: 'Google Business Profile cleanup', body: 'Categories, services, photos and the review path fixed, so "roofer near me" sends the call to you.' },
      { title: 'Estimate follow-up', body: "Replacement and claim estimate requests get followed up, so they don't sit cold." },
    ],
    examples: [
      { when: 'Saturday, 8:10 AM', call: 'Leak call after Friday night storms. The homeowner needs a tarp and an inspection before more rain on Monday.', ghost: 'Flagged urgent and sent to your lead manager with the address and what is leaking.' },
      { when: 'Tuesday, 6:00 PM', call: 'Hail damage call. The homeowner says they are calling a few roofers tonight.', ghost: 'Answered on the first ring, written up, and sent while the other roofers ring out.' },
      { when: 'Thursday, 1:30 PM', call: 'Full replacement quote while your crew is mid tear-off.', ghost: 'Estimate request written up with roof age and timeline, then followed up.' },
    ],
    faqs: [
      { question: "What's the best answering service for roofers?", answer: 'The one that answers, writes up the job, and sends it to you, and hands active leaks to a person. If your website and Google profile already bring calls, a phone-only service can be enough. If they don\u2019t, fix those too.' },
      { question: 'Can it handle storm surge calls?', answer: `Yes. Missed and after-hours calls get answered, written up, and sent to you, not a dead voicemail box. Active leaks are sent to your lead manager ${HANDOFF}.` },
      { question: 'Does the Ghost book inspections?', answer: 'No. It writes up the call and sends it to your lead manager, who sets the inspection. Booking rules stay with you.' },
      PRICE_FAQ('roofing'),
    ],
    closer: 'Stop losing storm calls to voicemail.',
    related: [
      { href: '/for/plumbing', label: 'Plumbing' },
      { href: '/for/hvac', label: 'HVAC' },
      { href: '/for/electrical', label: 'Electrical' },
      { href: '/ghost-system', label: 'Ghost System' },
      { href: '/pricing', label: 'Pricing' },
    ],
  },
  {
    slug: 'hvac',
    name: 'HVAC',
    mode: 'emergency',
    seoTitle: 'HVAC Answering Service + Website | Service Ghost',
    metaDescription:
      'No-heat and no-AC calls answered while your techs are on a job, written up and sent to your on-call lead manager. Ghost System for HVAC: a website you own and phone coverage.',
    eyebrow: 'HVAC answering service + website',
    h1: 'Answering service for HVAC companies',
    hook: 'HVAC: no-heat and no-AC calls answered while your techs are on a job.',
    lede: 'The 9 PM no-heat call and the 4 PM no-AC call both ring while your techs are busy. The Ghost answers the ones you miss, asks what the system is doing, and sends it to your on-call lead manager.',
    hero: {
      src: '/daylight/img/trades/hvac/hvac-hero.jpg',
      alt: 'HVAC technician kneeling at an outdoor condenser with gauge hoses attached, phone lit in his pocket',
      position: '55% 45%',
    },
    scene: {
      src: '/daylight/img/trades/hvac/hvac-scene.jpg',
      alt: 'Parent and two kids under a blanket on a couch in a cold house at night, parent on the phone',
      position: '50% 40%',
    },
    sampleCall: {
      time: '9:04 PM',
      label: 'No heat',
      rows: [
        ['Problem', 'Furnace running, no warm air'],
        ['Inside', '58 degrees, two kids at home'],
        ['System age', 'About 14 years'],
        ['Sent to', 'Your on-call lead manager'],
      ],
    },
    answerQuestion: 'What does an answering service for HVAC companies do?',
    answer: `An answering service for HVAC companies picks up the calls you can't: the no-heat call at 9 PM, the no-AC call during a compressor swap, the replacement quote at lunch. It asks what the system is doing and how bad it is inside, and sends the details to your assigned lead manager ${HANDOFF}, instead of voicemail.`,
    leaksHeading: 'Where HVAC calls leak',
    leaks: [
      'No-heat and no-AC calls after hours',
      'Calls that ring out while every tech is on a job',
      'Replacement and heat pump quotes that sit cold',
      'A Google profile that sends the emergency call to the next shop',
    ],
    leaksNote:
      "A family in a cold house does not wait for a callback. They call down the list until someone answers. It's not a work ethic problem. It's a phone problem.",
    callTypes: [
      {
        kind: 'Emergency',
        examples: 'No heat in winter, no cooling in a heat wave, water leaking from the air handler.',
        ghost: 'Answered when you miss it or after hours. What the system is doing and who is at home taken. Sent to your on-call lead manager.',
      },
      {
        kind: 'Service',
        examples: 'Short-cycling, frozen coil, thermostat issues.',
        ghost: 'Written up and sent to your lead manager for the next open slot.',
      },
      {
        kind: 'Estimate',
        examples: 'System replacement, heat pump quote, maintenance plan.',
        ghost: "Estimate request written up and followed up so the quote doesn't go cold.",
      },
    ],
    asksIntro:
      'The first minute decides whether it is tonight or tomorrow. The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your on-call lead manager.',
    asks: [
      'Name and a callback number',
      'Heat or cooling, and what is the system doing?',
      'How hot or cold is it inside, and is anyone at risk?',
      'Age of the system, if they know',
      'Address and the best time for a visit',
    ],
    season: {
      eyebrow: 'Busy season',
      heading: 'Cold snaps and heat waves',
      body: [
        'The first cold snap and the first heat wave land in the same weeks every year. That is when every tech is booked and the phone rings the most.',
        "The Ghost answers those calls the same way at 9 PM as at 9 AM. It gets what the system is doing, writes up what can wait, and sends what can't to your on-call lead manager.",
      ],
    },
    estimate: {
      heading: 'Replacement quote follow-up',
      body: [
        'A system replacement is a big decision, and the homeowner usually gets more than one quote. The shop that responds first, and follows up, gets a fair shot.',
        'Replacement and heat pump requests get written up with system age and what the homeowner wants, and followed up, so they do not sit cold.',
      ],
    },
    getCards: [
      { title: 'Phone agent on your lines', body: 'Missed calls and after-hours calls get answered, written up, and sent to you. Your on-call lead manager gets the details.' },
      { title: 'A website you own', body: 'Built for a homeowner on a phone. A clear call button, service pages, and a service request form. Forms go to your CRM.' },
      { title: 'Google Business Profile cleanup', body: 'Categories, services, photos and the review path fixed, so "AC repair near me" sends the call to you.' },
      { title: 'Estimate follow-up', body: "Replacement and heat pump quotes get followed up, so they don't sit cold." },
    ],
    examples: [
      { when: 'January, 9:00 PM', call: 'No-heat call. It is 19 degrees outside and there are kids in the house.', ghost: 'Flagged urgent and sent to your on-call lead manager with the address and system details.' },
      { when: 'Wednesday, 3:40 PM', call: 'No-AC call while your techs finish a compressor swap. The homeowner says it is 86 degrees inside.', ghost: 'Written up and sent so your lead manager can slot it tonight or first thing.' },
      { when: 'Monday, 12:15 PM', call: 'Heat pump replacement quote. The homeowner is comparing a few shops.', ghost: 'Estimate request written up with home size and system age, then followed up.' },
    ],
    faqs: [
      { question: "What's the best answering service for HVAC companies?", answer: 'The one that answers, writes up the job, and sends it to you, and hands no-heat and no-AC emergencies to a person. If your website and Google profile already bring calls, a phone-only service can be enough. If they don\u2019t, fix those too.' },
      { question: 'Can it handle after-hours no-heat calls?', answer: `Yes. Missed and after-hours calls get answered, written up, and sent to you. Urgent ones go to your on-call lead manager ${HANDOFF}.` },
      { question: 'Does it replace my dispatcher?', answer: 'No. It covers the calls nobody can pick up. Your team still decides who goes and when.' },
      PRICE_FAQ('HVAC'),
    ],
    closer: 'Stop losing no-heat calls to voicemail.',
    related: [
      { href: '/for/plumbing', label: 'Plumbing' },
      { href: '/for/roofing', label: 'Roofing' },
      { href: '/for/electrical', label: 'Electrical' },
      { href: '/ghost-system', label: 'Ghost System' },
      { href: '/pricing', label: 'Pricing' },
    ],
  },
  {
    slug: 'plumbing',
    name: 'Plumbing',
    mode: 'emergency',
    seoTitle: 'Plumbing Answering Service + Website | Service Ghost',
    metaDescription:
      'Burst-pipe and after-hours calls answered, written up and sent to you. Ghost System for plumbers: a website you own, phone coverage and a Google profile that works. Free Job Leak Scorecard to start.',
    eyebrow: 'Plumbing answering service + website',
    h1: 'Answering service for plumbers',
    hook: 'Plumbers: burst-pipe calls answered, written up, and sent to you.',
    lede: 'Emergency and after-hours calls answered, written up, and sent to you, a website you own, and a Google profile that sends the call to you. Live in 72 business hours after intake and access.',
    hero: {
      src: '/daylight/img/trades/plumbing/plumbing-hero.jpg',
      alt: 'Contractor walking a job site with a phone in hand',
      position: '60% 50%',
    },
    scene: {
      src: '/daylight/img/trades/plumbing/plumbing-scene.jpg',
      alt: 'Water spraying from a split pipe under a kitchen sink at night, homeowner holding a towel and a phone',
      position: '50% 50%',
    },
    sampleCall: {
      time: '9:04 PM',
      label: 'Burst pipe',
      rows: [
        ['Problem', 'Pipe split under the kitchen sink'],
        ['Water off', 'Main shut, floor wet'],
        ['How bad', 'One room'],
        ['Sent to', 'Your on-call lead manager'],
      ],
    },
    answerQuestion: 'What does an answering service for plumbing contractors do?',
    answer: `An answering service for plumbing contractors picks up the calls you can't: the burst pipe at 9 PM, the water heater quote at lunch, the drain call while you're under a sink. It finds out what's wrong and sends the details to your assigned lead manager ${HANDOFF}, instead of voicemail.`,
    leaksHeading: 'Where plumbing calls leak',
    leaks: [
      'Burst-pipe and drain emergencies after hours',
      'Water heater quote requests that sit cold',
      "A website that doesn't work on a homeowner's phone at 9 PM",
      'A Google profile that sends the emergency call to the next plumber',
    ],
    leaksNote:
      "You're under a sink with both hands busy. The phone buzzes in your pocket. By the time you call back, they've called someone else. It's not a work ethic problem. It's a phone problem.",
    callTypes: [
      {
        kind: 'Emergency',
        examples: 'Burst pipe, active leak, no water, sewer backup.',
        ghost: `Answered when you miss it or after hours. Address and problem taken. Details sent to your lead manager ${HANDOFF}.`,
      },
      {
        kind: 'Service',
        examples: 'Water heater out, slow drain, running toilet, low pressure.',
        ghost: 'Written up and sent to your lead manager for the next open slot.',
      },
      {
        kind: 'Estimate',
        examples: 'Repipe, water heater replacement, remodel rough-in.',
        ghost: "Estimate request written up and followed up so the quote doesn't go cold.",
      },
    ],
    asksIntro:
      'The first minute decides whether it is an emergency. The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.',
    asks: [
      'Name and a callback number',
      'Is the water shut off, or still running?',
      'Leak, clog, no hot water, or backup?',
      'One fixture, one floor, or the whole house?',
      'Address and the best time for a visit',
    ],
    season: {
      eyebrow: 'After hours and seasons',
      heading: 'After-hours and seasonal plumbing calls',
      body: [
        "Emergencies don't keep business hours. A frozen-pipe week or a holiday weekend can bring more calls than you can take. Every one that rings out is a homeowner calling the next number on Google.",
        "The Ghost answers those calls the same way at 9 PM as at 9 AM. It gets the address and the problem, writes up what can wait, and sends what can't to your lead manager.",
      ],
    },
    estimate: {
      heading: 'Water heater quote follow-up',
      body: [
        'A water heater replacement or a repipe is real money. The homeowner usually gets two or three quotes. The plumber who responds first, and follows up, gets a fair shot at the job.',
        'Quote requests get written up with what the homeowner needs and followed up, so your team can set the visit when the homeowner is ready.',
      ],
    },
    getCards: [
      { title: 'Phone agent on your lines', body: 'Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details.' },
      { title: 'A website you own', body: 'Built for a homeowner on a phone. A clear emergency call button, service pages, and a service request form. Forms go to your CRM.' },
      { title: 'Google Business Profile cleanup', body: 'Categories, services, photos and the review path fixed, so "plumber near me" sends the call to you.' },
      { title: 'Estimate follow-up', body: "Water heater and repipe quotes get followed up, so they don't sit cold." },
    ],
    examples: [
      { when: 'Tuesday, 2:00 AM', call: 'Burst pipe under the kitchen sink. The homeowner shut off the main but needs a plumber now.', ghost: 'Flagged urgent and sent to your on-call lead manager with the address.' },
      { when: 'Saturday, 5:30 PM', call: 'Sewer backup before a family dinner. Needs same-night or Sunday morning service.', ghost: 'Written up and sent so your lead manager can decide tonight or first thing.' },
      { when: 'Thursday, 3:00 PM', call: 'Water heater replacement quote while you replace a sump pump. The homeowner is comparing bids.', ghost: 'Estimate request written up with tank size and age, then followed up.' },
    ],
    faqs: [
      { question: "What's the best AI receptionist for plumbers?", answer: 'The one that answers, writes up the job, and sends it to you, and hands emergencies to a person. If your website and Google profile already bring calls, a phone-only receptionist can be enough. If they don\u2019t, fix those too.' },
      { question: 'Can it handle emergency plumbing calls?', answer: `Yes. Missed and after-hours calls get answered, written up, and sent to you, not a dead voicemail box. Urgent ones are sent to your lead manager ${HANDOFF}.` },
      { question: 'Do I need a new website?', answer: 'You get a website you own that works on a phone and captures the visit request. If yours already converts, we tell you so on the call.' },
      PRICE_FAQ('plumbing'),
    ],
    closer: 'Stop losing plumbing calls to voicemail.',
    related: [
      { href: '/for/hvac', label: 'HVAC' },
      { href: '/for/roofing', label: 'Roofing' },
      { href: '/for/electrical', label: 'Electrical' },
      { href: '/ghost-system', label: 'Ghost System' },
      { href: '/pricing', label: 'Pricing' },
    ],
  },
  {
    slug: 'electrical',
    name: 'Electrical',
    mode: 'emergency',
    seoTitle: 'Electrician Answering Service + Website | Service Ghost',
    metaDescription:
      'Outage and panel calls you miss get answered, written up and sent to you, with unsafe calls flagged for your on-call person. Ghost System for electricians: a website you own and phone coverage.',
    eyebrow: 'Electrician answering service + website',
    h1: 'Answering service for electricians',
    hook: 'Electricians: the calls you miss in a panel get answered.',
    lede: 'Outages, tripped breakers and EV charger quotes call while you are in an attic. The Ghost answers the ones you miss, flags anything that sounds unsafe for your on-call person, and writes up the rest.',
    hero: {
      src: '/daylight/img/trades/electrical/electrical-hero.jpg',
      alt: 'Electrician with a headlamp working in an open breaker panel in a garage, phone on the ledge',
      position: '45% 40%',
    },
    scene: {
      src: '/daylight/img/trades/electrical/electrical-scene.jpg',
      alt: 'Homeowner in a dark hallway using a phone flashlight to look at a breaker box',
      position: '60% 50%',
    },
    sampleCall: {
      time: '7:02 PM',
      label: 'Breaker won\u2019t reset',
      rows: [
        ['Problem', 'Half the house dark, breaker trips again'],
        ['Smell or sparks', 'None reported'],
        ['Property', 'Home, owner occupied'],
        ['Sent to', 'Your on-call lead manager'],
      ],
    },
    answerQuestion: 'What does an answering service for electricians do?',
    answer: `An answering service for electricians picks up the calls you can't: the outage call while you're in a panel, the EV charger quote at lunch, the burning smell at 8 PM. It asks what is happening and flags anything that sounds unsafe, then sends the details to your assigned lead manager ${HANDOFF}, instead of voicemail.`,
    leaksHeading: 'Where electrical calls leak',
    leaks: [
      'Outage and breaker calls after hours',
      'Calls that ring out while you are in an attic or a panel',
      'Panel upgrade and EV charger quotes that sit cold',
      'A Google profile that sends the call to the next electrician',
    ],
    leaksNote:
      "A homeowner with no power and a phone flashlight does not leave a voicemail. They call the next electrician who answers. It's not a work ethic problem. It's a phone problem.",
    callTypes: [
      {
        kind: 'Emergency',
        examples: 'Power out to part of the house, breaker will not reset, burning smell.',
        ghost: 'Answered when you miss it or after hours. Anything that sounds unsafe is flagged and sent to your on-call person right away.',
      },
      {
        kind: 'Service',
        examples: 'Dead outlet or circuit, lighting, GFCI trips.',
        ghost: 'Written up and sent to your lead manager for the next open slot.',
      },
      {
        kind: 'Estimate',
        examples: 'Panel upgrade, EV charger, generator hookup.',
        ghost: "Estimate request written up and followed up so the quote doesn't go cold.",
      },
    ],
    asksIntro:
      'The first minute decides whether it is unsafe tonight or a visit this week. The Ghost asks the questions you would ask, in plain words, and leaves the technical call to you.',
    asks: [
      'Name and a callback number',
      'No power, sparks, buzzing, or a burning smell?',
      'Whole house or one area?',
      'Home, rental or business?',
      'Address and the best time for a visit',
    ],
    season: {
      eyebrow: 'Storms and quote season',
      heading: 'Outage nights and quote season',
      body: [
        'Outage calls stack up after storms, and charger and panel quotes come in all year. Both ring while you are on a job.',
        "The Ghost answers those calls the same way at 8 PM as at 8 AM. It gets what is happening, writes up what can wait, and sends what can't to your on-call lead manager.",
      ],
    },
    estimate: {
      heading: 'Panel and charger quote follow-up',
      body: [
        'A panel upgrade or EV charger install is real money, and the homeowner often gets a few bids. The electrician who responds first, and follows up, gets a fair shot.',
        'Quote requests get written up with the property and what the homeowner wants installed, and followed up, so they do not sit cold.',
      ],
    },
    getCards: [
      { title: 'Phone agent on your lines', body: 'Missed calls and after-hours calls get answered, written up, and sent to you. Unsafe-sounding calls are flagged for your on-call person.' },
      { title: 'A website you own', body: 'Built for a homeowner on a phone. A clear call button, service pages, and a quote request form. Forms go to your CRM.' },
      { title: 'Google Business Profile cleanup', body: 'Categories, services, photos and the review path fixed, so "electrician near me" sends the call to you.' },
      { title: 'Estimate follow-up', body: "Panel, charger and generator quotes get followed up, so they don't sit cold." },
    ],
    examples: [
      { when: 'Weeknight, 7:00 PM', call: "Power outage call. The breaker won't reset and the homeowner needs power for work in the morning.", ghost: 'Written up with what tripped and sent to your on-call lead manager.' },
      { when: 'Saturday, 10:00 AM', call: 'Panel upgrade inquiry for an EV charger. The homeowner is comparing bids.', ghost: 'Estimate request written up with panel age and charger plans, then followed up.' },
      { when: 'Tuesday, 12:00 PM', call: 'Generator quote while you run wire in an attic.', ghost: 'Written up with fuel type and what must stay on, then sent to your lead manager.' },
    ],
    faqs: [
      { question: "What's the best answering service for electricians?", answer: 'The one that answers, writes up the job, sends it to you, and flags unsafe calls for a person. If your website and Google profile already bring calls, a phone-only service can be enough. If they don\u2019t, fix those too.' },
      { question: 'Does the Ghost give electrical advice?', answer: 'No. It asks plain questions, flags anything that sounds unsafe for your on-call person, and leaves the technical call to you.' },
      { question: 'Will it answer calls I pick up?', answer: 'No. Calls you answer stay with you. The Ghost covers the ones you miss and the ones after hours.' },
      PRICE_FAQ('electrical'),
    ],
    closer: 'Stop losing outage calls to voicemail.',
    related: [
      { href: '/for/plumbing', label: 'Plumbing' },
      { href: '/for/hvac', label: 'HVAC' },
      { href: '/for/roofing', label: 'Roofing' },
      { href: '/ghost-system', label: 'Ghost System' },
      { href: '/pricing', label: 'Pricing' },
    ],
  },
]

/**
 * The four hand-written pages carry four FAQs, and the FAQPage schema reads the same list the page
 * shows. The older template had six. Two of its answers per trade come back here so the visible FAQ
 * and the schema stay identical at six. Answers are taken verbatim from trades.ts. The older answers
 * that promised a go-live deadline with free work are left out on purpose.
 */
const RESTORED_FAQ_QUESTIONS: Record<string, string[]> = {
  roofing: [
    'Can this handle insurance claim volume during storm season?',
    'Does the Ghost answer every roofing call?',
  ],
  hvac: [
    'Can the Ghost tell a homeowner when a tech will arrive?',
    'What happens when a no-heat call comes in at midnight?',
  ],
  plumbing: [
    'Does the Ghost handle drain cleaning and water heater calls the same way?',
    'Does the Ghost answer every plumbing call?',
  ],
  electrical: [
    'Can the Ghost handle panel and service upgrade calls?',
    'Does the Ghost answer every electrical call?',
  ],
}

function withRestoredFaqs(t: TradeV2): TradeV2 {
  const wanted = RESTORED_FAQ_QUESTIONS[t.slug]
  const older = getTrade(t.slug)?.faqs
  if (!wanted || !older) return t
  const restored = wanted.map((q) => older.find((f) => f.question === q)).filter((f): f is { question: string; answer: string } => !!f)
  const price = t.faqs.slice(-1)
  return { ...t, faqs: [...t.faqs.slice(0, -1), ...restored, ...price] }
}

/** All 23 trades. The four above were written by hand; the rest live in trade-v2-more.ts. */
export const TRADES_V2: TradeV2[] = [
  ...FIRST_FOUR.map(withRestoredFaqs),
  ...MORE_TRADES_V2.map((t) => ({ ...t, faqs: [...t.faqs, PRICE_FAQ(t.name.toLowerCase().replace('&', 'and'))] })),
]

export function getTradeV2(slug: string): TradeV2 | undefined {
  return TRADES_V2.find((t) => t.slug === slug)
}

/**
 * Section order. Estimate-led trades lead with first response and follow-up, not urgency,
 * and list the urgent call type last. The mid-page CTA band follows the third section.
 */
export type TradeV2Section = 'answer' | 'leaks' | 'calls' | 'followup' | 'offer' | 'faq'

export function sectionOrder(mode: TradeV2Mode): TradeV2Section[] {
  return mode === 'estimate'
    ? ['followup', 'answer', 'calls', 'leaks', 'offer', 'faq']
    : ['answer', 'leaks', 'calls', 'followup', 'offer', 'faq']
}

/** Call types in display order: urgent first for emergency trades, last for estimate trades. */
export function orderedCallTypes(t: TradeV2): TradeV2CallType[] {
  const urgent = (c: TradeV2CallType) => c.kind === 'Emergency' || c.kind === 'Urgent'
  const rest = t.callTypes.filter((c) => !urgent(c))
  const hot = t.callTypes.filter(urgent)
  return t.mode === 'estimate' ? [...rest, ...hot] : [...hot, ...rest]
}
