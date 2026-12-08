/**
 * Trade pages 5 to 23 for the v2 template. First drafted from the Dec 6 trade audit Page and
 * lib/seo/pseo/trades.ts, then edited by hand. The price FAQ is appended in trade-v2.ts.
 */
import type { TradeV2 } from './trade-v2'

export const MORE_TRADES_V2: TradeV2[] = [
  {
    "slug": "restoration",
    "name": "Restoration",
    "mode": "emergency",
    "seoTitle": "Restoration Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for restoration companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Restoration answering service",
    "h1": "Answering service for restoration companies",
    "hook": "Restoration: the 2 AM water call gets answered, not voicemailed.",
    "lede": "Water and fire calls do not wait for morning, and the homeowner calls down the list until someone picks up. The Ghost answers what you miss, gets the source, the rooms and the insurance details, and sends it to your on-call lead.",
    "hero": {
      "src": "/daylight/img/trades/restoration/restoration-hero.jpg",
      "alt": "Restoration technician in rubber boots setting up air movers in a flooded finished basement at night"
    },
    "scene": {
      "src": "/daylight/img/trades/restoration/restoration-scene.jpg",
      "alt": "Water spreading across a laundry room floor from a burst washer hose while the homeowner calls for help"
    },
    "sampleCall": {
      "time": "2:14 AM",
      "label": "Water loss",
      "rows": [
        [
          "Problem",
          "Washer hose burst, water across the laundry floor"
        ],
        [
          "Where",
          "First floor, spreading to the hall"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for water, fire, and storm restoration companies do?",
    "answer": "An answering service for water, fire, and storm restoration companies picks up the calls you miss and the ones after hours: burst pipe, mold concern, and rebuild estimate. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where restoration calls leak",
    "leaks": [
      "Water mitigation calls at 2am",
      "Insurance referral leads that need instant response",
      "Mobile sites that can’t start a claim intake",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Mitigation SLAs punish every unanswered ring. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "Burst pipe, appliance hose, sewage backup.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Mold concern, smoke odor, drying check.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "Rebuild estimate, insurance-referred job.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Is water still coming in, and is the source shut off?",
      "Clean water, appliance water, or sewage?",
      "How many rooms or floors?",
      "Insurance carrier and claim number, if they have one"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for restoration companies",
      "body": [
        "Freeze weeks and storm nights stack calls at the worst hour.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The restoration company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"restoration company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "3 AM",
        "call": "Water damage call: washing machine hose burst and the basement is flooding.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Friday evening",
        "call": "Fire damage referral from an insurance adjuster: needs mitigation start by Monday.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Sunday morning",
        "call": "Storm damage call Sunday morning after overnight wind took shingles off and rain got into the attic.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Is Ghost System built for 24/7 restoration?",
        "answer": "Ghost System covers missed and after-hours paths that answer, write up, and send the job to you, plus a live capture website you own. The stack restoration owners need when every hour of silence costs the job."
      },
      {
        "question": "Can this handle insurance referral volume?",
        "answer": "Yes. When adjusters and homeowners call, missed and after-hours calls get answered, intake details captured, and your assigned lead manager gets a handoff by text or CRM alert immediately."
      },
      {
        "question": "What happens when a mitigation call comes in at 2am?",
        "answer": "The Ghost answers, asks what happened (water, fire, storm), where the damage is, and whether mitigation started. It writes up the job and sends it to your on-call lead manager by text or CRM alert."
      },
      {
        "question": "Does the Ghost know restoration terminology like category 3 water?",
        "answer": "The Ghost asks what happened in plain language and writes it up: your lead manager gets the details and decides category, urgency, and dispatch. Technical classification stays with your crew."
      },
      {
        "question": "Can Ghost System help when storms create call surges?",
        "answer": "Yes. When weather floods your phone with water, wind, and mold calls, missed and after-hours calls get answered and written up while your crews are on mitigation jobs."
      }
    ],
    "closer": "Stop losing restoration calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "garage-doors",
    "name": "Garage doors",
    "mode": "emergency",
    "seoTitle": "Garage Door Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for garage door companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Garage doors answering service",
    "h1": "Answering service for garage door companies",
    "hook": "Garage doors: the 6 PM broken-spring call gets answered.",
    "lede": "Springs snap when people get home from work, right when your techs are finishing the last job. The Ghost answers what you miss, finds out if the car is stuck inside, and sends it to you.",
    "hero": {
      "src": "/daylight/img/trades/garage-doors/garage-doors-hero.jpg",
      "alt": "Garage door technician on a ladder replacing a torsion spring above an open residential garage door"
    },
    "scene": {
      "src": "/daylight/img/trades/garage-doors/garage-doors-scene.jpg",
      "alt": "Homeowner in a driveway at dusk looking at a closed garage door, phone in hand"
    },
    "sampleCall": {
      "time": "6:05 PM",
      "label": "Broken spring",
      "rows": [
        [
          "Problem",
          "Door will not open, loud bang this morning"
        ],
        [
          "Where",
          "Two-car garage, car inside"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for garage door companies do?",
    "answer": "An answering service for garage door companies picks up the calls you miss and the ones after hours: broken spring, opener not working, and new door. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where garage doors calls leak",
    "leaks": [
      "Spring and opener emergencies after work",
      "Same-day service requests that hit voicemail",
      "Thin brochure sites with no mobile request path",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Stuck doors and broken springs are evening-peak jobs. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "Broken spring, door stuck with the car inside, door off track.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Opener not working, noisy door, sensor trouble.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "New door, opener replacement, insulated door quote.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Is the door stuck open or closed? Is a car inside?",
      "Did they hear a loud bang?",
      "Opener type, if they know",
      "Address and when they need it"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for garage door companies",
      "body": [
        "Cold snaps break springs; weekday evenings are the peak.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The garage door company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"garage door company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "6:30 PM",
        "call": "Broken spring call: homeowner just got home from work and the door won’t open, car is stuck inside.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Saturday morning",
        "call": "Opener replacement inquiry: door opens but won’t close, and the homeowner needs it fixed before leaving town Sunday.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Wednesday afternoon",
        "call": "Same-day service request that comes in while you’re finishing an install across town.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Will this work for a one-truck garage door shop?",
        "answer": "Yes. Ghost System is built for owner-ops: live capture connected to your Service Ghost account in 72 business hours after intake and access, plus phone coverage so you stay on installs while jobs still get written up and sent to you."
      },
      {
        "question": "Can the Ghost handle emergency and scheduled garage door jobs?",
        "answer": "Yes. The Ghost asks what the problem is (won’t open, won’t close, broken spring, bad opener), writes it up with urgency, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a caller needs same-day service?",
        "answer": "The Ghost collects the job details and urgency, writes it up, and hands off by message to your assigned lead manager. Your lead manager decides whether you can fit it in today or schedule tomorrow."
      },
      {
        "question": "Do garage door companies really lose jobs to voicemail?",
        "answer": "Broken springs and stuck doors happen when homeowners get home from work: evening and weekend peak times. If your line goes to voicemail, they call the next garage door company that answers."
      },
      {
        "question": "Does the Ghost answer every garage door call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing garage doors calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "pest-control",
    "name": "Pest control",
    "mode": "estimate",
    "seoTitle": "Pest Control Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for pest control companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Pest control answering service",
    "h1": "Answering service for pest control companies",
    "hook": "Pest control: the after-dinner bug sighting gets answered.",
    "lede": "Homeowners call when they see the problem, usually after your route day ends. The Ghost answers what you miss, asks what they saw and where, and sends it to you to schedule or quote a plan.",
    "hero": {
      "src": "/daylight/img/trades/pest-control/pest-control-hero.jpg",
      "alt": "Pest control technician with a sprayer checking a crawlspace vent on the side of a house"
    },
    "scene": {
      "src": "/daylight/img/trades/pest-control/pest-control-scene.jpg",
      "alt": "Homeowner leaning over a kitchen counter by the sink at night, phone in hand, checking for ants"
    },
    "sampleCall": {
      "time": "7:40 PM",
      "label": "New pest sighting",
      "rows": [
        [
          "Problem",
          "Line of ants along the kitchen counter"
        ],
        [
          "Where",
          "Kitchen, near the sink"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for pest control companies do?",
    "answer": "An answering service for pest control companies picks up the calls you miss and the ones after hours: wasp nest by a door, one-time treatment for ants, and quarterly plan. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where pest control calls leak",
    "leaks": [
      "Same-week pest sightings that call after dinner",
      "Recurring service quotes that never get a text-back",
      "Mobile forms that abandon before the address is saved",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Homeowners call when they see the bug, not during your route window. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Quarterly plan, termite inspection, new-home inspection.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "One-time treatment for ants, roaches or spiders.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Wasp nest by a door, rodents inside, bed bugs.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "What did they see, and where?",
      "How long has it been going on?",
      "Kids or pets in the home?",
      "One visit or a plan?"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for pest control companies",
      "body": [
        "Spring ants, summer wasps, fall rodents. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The pest control company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"pest control company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "8 PM",
        "call": "Roach sighting call: homeowner saw them in the kitchen and wants service this week.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Sunday afternoon",
        "call": "Termite inspection request after a neighbor got treated: homeowner is comparing three bids.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday morning",
        "call": "Recurring service inquiry that comes in while you’re spraying a commercial account.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Is this only for termite companies?",
        "answer": "No. General pest, termite, and wildlife exclusion shops that live on the phone get the same Ghost System install: site plus missed-call path connected to your Service Ghost account."
      },
      {
        "question": "Can the Ghost handle one-time and recurring pest control leads?",
        "answer": "Yes. The Ghost asks what the pest problem is (ants, roaches, rodents, termites) and whether the homeowner wants one-time treatment or recurring service, writes it up, and sends it to your assigned lead manager."
      },
      {
        "question": "What if a pest control caller wants a quote over the phone?",
        "answer": "The Ghost collects the pest type, property size, and urgency, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with pricing and scheduling."
      },
      {
        "question": "Does Ghost System work for pest control route businesses?",
        "answer": "Yes. When you’re on your route and can’t answer, missed calls get written up and sent to you so you can follow up between stops or at the end of the day."
      },
      {
        "question": "Does the Ghost answer every pest control call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing pest control calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "windows-doors",
    "name": "Windows & doors",
    "mode": "estimate",
    "seoTitle": "Window and Door Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for window and door companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Windows and doors answering service",
    "h1": "Answering service for window and door companies",
    "hook": "Windows and doors: evening estimate requests get answered first.",
    "lede": "Replacement buyers shop after work and call three companies. The Ghost answers what you miss, gets the count, the style and the timeline, and sends it to you to set the in-home measure.",
    "hero": {
      "src": "/daylight/img/trades/windows-doors/windows-doors-hero.jpg",
      "alt": "Installer holding a level against a new window set into a brick wall"
    },
    "scene": {
      "src": "/daylight/img/trades/windows-doors/windows-doors-scene.jpg",
      "alt": "Couple at a dining table in the evening comparing notes on a laptop for new windows"
    },
    "sampleCall": {
      "time": "8:20 PM",
      "label": "Estimate request",
      "rows": [
        [
          "Problem",
          "Replace eight original windows"
        ],
        [
          "Where",
          "Two-story brick house"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for window and door companies do?",
    "answer": "An answering service for window and door companies picks up the calls you miss and the ones after hours: broken glass, stuck window, and whole-house replacement. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where windows and doors calls leak",
    "leaks": [
      "In-home estimate requests after showroom hours",
      "Storm-window and replacement leads that go cold",
      "Desktop catalogs that don’t capture a request on mobile",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "High-ticket estimate demand spikes evenings and weekends in growth suburbs. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Whole-house replacement, patio door, entry door.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Stuck window, failed seal, drafty door.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Broken glass, a door that will not lock, storm damage.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "How many windows or doors, and which rooms?",
      "Repair or replacement?",
      "Do they own the home, and what is the timeline?",
      "Best time for a measure"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for window and door companies",
      "body": [
        "Spring and fall estimate seasons; storm damage after wind.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The window company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"window company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Replacement window inquiry: homeowner wants estimates for 12 windows before winter.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday evening",
        "call": "Patio door estimate request: old slider is sticking and the homeowner is getting quotes from three companies.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday afternoon",
        "call": "Storm window inquiry Thursday afternoon while you’re measuring another job: lead came from a referral.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Do you build us a full marketing site or a capture site?",
        "answer": "Ghost System is a lead-capture setup for your business (mobile-first forms to CRM), not a 90-day rebrand. If phones are already covered, you can still buy Ghost Care on its own."
      },
      {
        "question": "Can the Ghost handle in-home estimate requests?",
        "answer": "Yes. The Ghost asks what windows or doors the homeowner wants replaced, how many, and when they want the estimate, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a window replacement caller wants pricing over the phone?",
        "answer": "The Ghost collects the project details (window count, size, style) and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing and schedules the in-home measure."
      },
      {
        "question": "Do window companies need Ghost System or just a better website?",
        "answer": "If estimate requests come by phone and your site doesn’t capture them on mobile, you need both: a mobile capture site plus missed and after-hours answering. Ghost System installs both."
      },
      {
        "question": "Does the Ghost answer every window and door call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing windows and doors calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "siding",
    "name": "Siding",
    "mode": "estimate",
    "seoTitle": "Siding Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for siding contractors. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Siding answering service",
    "h1": "Answering service for siding contractors",
    "hook": "Siding: hail and wind leads answered before they call the next crew.",
    "lede": "After hail, every homeowner on the street calls around. The Ghost answers what you miss, notes the damage and any insurance claim, and sends it to you so your estimate goes out first.",
    "hero": {
      "src": "/daylight/img/trades/siding/siding-hero.jpg",
      "alt": "Siding installer on a ladder nailing new lap siding on a two-story house under a grey sky"
    },
    "scene": {
      "src": "/daylight/img/trades/siding/siding-scene.jpg",
      "alt": "Homeowner and a siding estimator in a front yard looking up at worn siding, estimator holding a clipboard"
    },
    "sampleCall": {
      "time": "9:30 AM",
      "label": "Storm estimate",
      "rows": [
        [
          "Problem",
          "Hail dents and cracked panels after Saturday"
        ],
        [
          "Where",
          "North and west sides, two stories"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for siding contractors do?",
    "answer": "An answering service for siding contractors picks up the calls you miss and the ones after hours: siding torn off in wind, loose or cracked panels, and full re-side. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where siding calls leak",
    "leaks": [
      "Storm and hail siding leads nights and weekends",
      "Estimate follow-ups that never leave the inbox",
      "Weak mobile capture on insurance-driven traffic",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Storm seasons fill the phone, and punish slow follow-up. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Full re-side, color change, insurance estimate.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Loose or cracked panels.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Siding torn off in wind, water getting behind it.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Storm damage or age?",
      "Which sides, and how many stories?",
      "Is an insurance claim open?",
      "Address and the best time"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for siding contractors",
      "body": [
        "Hail and wind season. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The siding contractor who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"siding contractor near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Sunday morning",
        "call": "Hail damage inquiry after Saturday storms: homeowner needs an estimate before the insurance adjuster comes Tuesday.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Friday evening",
        "call": "Siding replacement quote request for a whole house: homeowner is comparing four bids.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Wednesday afternoon",
        "call": "Storm damage call that comes in while you’re on a ladder: wind tore panels off last night.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Can this help with storm-season volume?",
        "answer": "Yes. Capture plus missed-call and after-hours answering paths keep storm leads from dying while crews are on walls and roofs."
      },
      {
        "question": "Can the Ghost handle insurance siding claims?",
        "answer": "Yes. The Ghost asks what the storm damage is (hail dents, wind tears, water intrusion), writes it up with photos if the homeowner texts them, and sends it to your assigned lead manager by CRM alert."
      },
      {
        "question": "What if a siding caller wants a ballpark price over the phone?",
        "answer": "The Ghost collects the project scope (whole house, one side, storm repair) and property details, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing."
      },
      {
        "question": "Do siding contractors need this if they already have a website?",
        "answer": "If your site doesn’t capture estimate requests on a homeowner’s phone and missed calls go to voicemail, yes. Ghost System installs a mobile capture site plus missed and after-hours answering."
      },
      {
        "question": "Does the Ghost answer every siding call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing siding calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "insulation",
    "name": "Insulation",
    "mode": "estimate",
    "seoTitle": "Insulation Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for insulation contractors. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Insulation answering service",
    "h1": "Answering service for insulation contractors",
    "hook": "Insulation: attic and spray-foam quotes answered while you are in an attic.",
    "lede": "Homeowners ask about insulation when the bill arrives or a room will not stay warm. The Ghost answers what you miss, gets the home's age, size and problem, and sends it to you to quote.",
    "hero": {
      "src": "/daylight/img/trades/insulation/insulation-hero.jpg",
      "alt": "Insulation installer in a protective suit and respirator spraying foam between attic rafters"
    },
    "scene": {
      "src": "/daylight/img/trades/insulation/insulation-scene.jpg",
      "alt": "Homeowner in a hallway looking up at an open attic hatch, phone in hand"
    },
    "sampleCall": {
      "time": "6:50 PM",
      "label": "Estimate request",
      "rows": [
        [
          "Problem",
          "Upstairs rooms cold, attic insulation thin"
        ],
        [
          "Where",
          "Attic over the second floor"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for insulation and energy contractors do?",
    "answer": "An answering service for insulation and energy contractors picks up the calls you miss and the ones after hours: ice dams, cold rooms, and spray foam. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where insulation calls leak",
    "leaks": [
      "Attic and spray-foam quote requests after hours",
      "Energy-rebate leads that need a fast write-up",
      "Sites that don’t convert on a homeowner’s phone",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "New-build and retrofit demand in boom metros rewards whoever answers first. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Spray foam, blown-in attic, crawlspace, new build.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Cold rooms, drafts, attic top-up.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Ice dams, attic condensation stains.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "High bills, cold rooms, or ice dams?",
      "Attic, walls, crawlspace or new build?",
      "Square footage and home age, if known",
      "Best time for an inspection"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for insulation contractors",
      "body": [
        "The first cold month and the first big utility bill.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The insulation contractor who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"insulation contractor near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Attic insulation quote request: homeowner’s cooling bills doubled this summer and they want estimates from three contractors.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday evening",
        "call": "Spray foam inquiry for a new shop building: needs the quote by Friday.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday afternoon",
        "call": "Energy rebate call that comes in while you’re spraying a job: lead came from a utility program search.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Is this for spray foam only?",
        "answer": "No. Spray foam, attic, and weatherization shops with phone-led demand all fit Ghost System: live lead capture plus phone coverage."
      },
      {
        "question": "Can the Ghost handle new construction and retrofit insulation calls?",
        "answer": "Yes. The Ghost asks whether the project is new-build, attic upgrade, or weatherization, collects property details, and sends the job to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if an insulation caller wants pricing over the phone?",
        "answer": "The Ghost collects square footage, insulation type (blown, batt, spray foam) and project timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with pricing."
      },
      {
        "question": "Do insulation contractors lose jobs to missed calls?",
        "answer": "New-build schedules and energy rebate deadlines create urgency. Homeowners and builders call multiple contractors: whoever answers and writes up the quote first gets the job."
      },
      {
        "question": "Does the Ghost answer every insulation call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing insulation calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "solar",
    "name": "Solar",
    "mode": "estimate",
    "seoTitle": "Solar Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for solar installers. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Solar answering service",
    "h1": "Answering service for solar installers",
    "hook": "Solar: consult requests answered before the homeowner books someone else.",
    "lede": "Solar buyers ask in the evening, after they read their bill. The Ghost answers what you miss, gets the bill range, the roof and the timeline, and sends it to your lead manager to set the consult.",
    "hero": {
      "src": "/daylight/img/trades/solar/solar-hero.jpg",
      "alt": "Two solar installers in harnesses mounting panels on a shingle roof"
    },
    "scene": {
      "src": "/daylight/img/trades/solar/solar-scene.jpg",
      "alt": "Homeowner at a kitchen island in the evening reading a utility bill beside a laptop and a mug"
    },
    "sampleCall": {
      "time": "8:45 PM",
      "label": "Consult request",
      "rows": [
        [
          "Problem",
          "Wants solar after a high summer bill"
        ],
        [
          "Where",
          "South-facing shingle roof"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for solar and home-energy installers do?",
    "answer": "An answering service for solar and home-energy installers picks up the calls you miss and the ones after hours: system down, monitoring issue, and new system consult. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where solar calls leak",
    "leaks": [
      "Consultation requests that hit after the sales floor closes",
      "Site-survey follow-ups that stall",
      "Lead forms that don’t sync to a real calendar",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "High-ticket consults die when the first response is slow. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "New system consult, battery add-on, roof and solar.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Monitoring issue, battery question.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "System down, inverter error, storm damage to panels.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Own or rent the home?",
      "Roughly what is the monthly electric bill?",
      "Roof age and shade",
      "Best time for a consult"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for solar installers",
      "body": [
        "Bill spikes in summer and winter. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The solar installer who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"solar installer near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Sunday afternoon",
        "call": "Solar consultation request: homeowner wants to compare quotes from three installers before deciding.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Wednesday evening",
        "call": "Site survey follow-up from last week: homeowner is ready to move forward but hasn’t heard back.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Friday morning",
        "call": "Battery backup inquiry that comes in while you’re on a roof: lead came from a local ad.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Do you run our solar ads?",
        "answer": "No. We do not touch ad budgets. Ghost System fixes the leak on the site and phones so the leads you already pay for get written up and sent to you."
      },
      {
        "question": "Can the Ghost handle solar consultation scheduling?",
        "answer": "The Ghost collects consultation requests (property details, electric bill range, timeline), writes it up, and sends it to your assigned lead manager by CRM alert. Your lead manager schedules the consult."
      },
      {
        "question": "What if a solar caller wants pricing over the phone?",
        "answer": "The Ghost explains that solar pricing needs a site survey, collects property and usage details, writes it up, and hands off by message to your assigned lead manager. Your lead manager schedules the survey."
      },
      {
        "question": "Do solar installers need this if they have a sales team?",
        "answer": "If consult requests come by phone and your site doesn’t capture them on mobile, yes. Ghost System covers missed calls and after-hours while your sales team is off, plus a mobile capture site."
      },
      {
        "question": "Does the Ghost answer every solar call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing solar calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "generators",
    "name": "Generators",
    "mode": "emergency",
    "seoTitle": "Generators Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for generator installers. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Generators answering service",
    "h1": "Answering service for generator installers",
    "hook": "Generators: outage calls answered while the lights are still out.",
    "lede": "When the power goes out, the neighborhood wants a generator and calls that night. The Ghost answers what you miss, gets the home size and what must stay on, and sends it to you to schedule the estimate.",
    "hero": {
      "src": "/daylight/img/trades/generators/generators-hero.jpg",
      "alt": "Technician wiring a transfer switch beside a standby generator on a concrete pad"
    },
    "scene": {
      "src": "/daylight/img/trades/generators/generators-scene.jpg",
      "alt": "Dark suburban street during a power outage, one homeowner in a driveway with a flashlight"
    },
    "sampleCall": {
      "time": "7:15 PM",
      "label": "Outage call",
      "rows": [
        [
          "Problem",
          "Power out on the street, standby unit will not start"
        ],
        [
          "Where",
          "Generator pad, side of the house"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for generator and backup-power companies do?",
    "answer": "An answering service for generator and backup-power companies picks up the calls you miss and the ones after hours: standby unit will not start during an outage, annual service, and new standby install. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where generators calls leak",
    "leaks": [
      "Outage-driven generator inquiries after storms",
      "Transfer-switch quotes that never get a callback",
      "Mobile sites that can’t request a site survey",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Outage spikes are pure after-hours demand. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "Standby unit will not start during an outage.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Annual service, transfer switch issue.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "New standby install, portable hookup.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Is the power out now, and do they have a generator?",
      "What must stay on: medical equipment, sump pump, whole house?",
      "Natural gas or propane?",
      "Address and the best time"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for generator installers",
      "body": [
        "Storm and outage weeks. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The generator installer who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"generator installer near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday night",
        "call": "Generator inquiry after a 4-hour outage: homeowner wants quotes from three installers by Monday.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday morning",
        "call": "Transfer switch estimate request: homeowner already has a generator but needs it wired to the panel.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday afternoon",
        "call": "Standby generator call that comes in while you’re finishing another install: lead came from a storm prep search.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Does this cover standby and portable generator shops?",
        "answer": "Yes. Any owner-led generator install business that loses jobs to missed calls and a weak mobile capture site."
      },
      {
        "question": "Can the Ghost handle generator sizing and spec questions?",
        "answer": "The Ghost asks what the homeowner wants to back up (whole house, essentials, specific circuits), collects property details, and hands off by message to your assigned lead manager. Your lead manager sizes the unit."
      },
      {
        "question": "What if a generator caller wants pricing over the phone?",
        "answer": "The Ghost explains that generator pricing needs a site survey, collects home size and backup priorities, writes it up, and sends it to your assigned lead manager by CRM alert. Your lead manager schedules the estimate."
      },
      {
        "question": "Do generator installers get more calls after storms?",
        "answer": "Outages create immediate demand. Homeowners call evenings and weekends when power goes out: missed calls go to the next generator company that answers."
      },
      {
        "question": "Does the Ghost answer every generator call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing generators calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "tree-service",
    "name": "Tree service",
    "mode": "emergency",
    "seoTitle": "Tree Service Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for tree service companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Tree service answering service",
    "h1": "Answering service for tree service companies",
    "hook": "Tree service: storm calls answered while your crew is up a tree.",
    "lede": "After a storm, the first tree company to answer usually gets the job. The Ghost answers what you miss, asks what fell and what it hit, and sends the urgent ones straight to you.",
    "hero": {
      "src": "/daylight/img/trades/tree-service/tree-service-hero.jpg",
      "alt": "Arborist roped into a large tree with a chainsaw while a crew member and truck wait below"
    },
    "scene": {
      "src": "/daylight/img/trades/tree-service/tree-service-scene.jpg",
      "alt": "Large limb fallen across a driveway onto a parked car after a storm"
    },
    "sampleCall": {
      "time": "7:05 AM",
      "label": "Storm damage",
      "rows": [
        [
          "Problem",
          "Limb down across the driveway and a car"
        ],
        [
          "Where",
          "Front yard, oak by the drive"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for tree service and arborist companies do?",
    "answer": "An answering service for tree service and arborist companies picks up the calls you miss and the ones after hours: tree on a house or car, hanging limbs, and pruning. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where tree service calls leak",
    "leaks": [
      "Storm tree emergencies after hours",
      "Removal quotes that go unanswered while crews are aloft",
      "Sites that don’t capture a request from a phone in the driveway",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Storms create same-day demand: voicemail loses to whoever answers. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "Tree on a house or car, limb blocking a driveway.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Hanging limbs, dead tree removal.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "Pruning, removal quote, stump grinding.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Did it hit the house, a car, or a power line?",
      "How big is the tree or limb?",
      "Is anyone blocked in?",
      "Address and access for the truck"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for tree service companies",
      "body": [
        "Storm mornings. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The tree service who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"tree service near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday night",
        "call": "Storm tree emergency: oak branch fell on the garage roof and the homeowner needs it off before more weather comes.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Monday morning",
        "call": "Removal quote request: dead tree is leaning toward the house and needs to come down this week.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday afternoon",
        "call": "Trimming inquiry that comes in while you’re up in a bucket truck: HOA compliance deadline is next month.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Can this help with storm call surges?",
        "answer": "Yes. Missed-call and after-hours paths plus a live capture site keep storm calls answered and handed off to the assigned lead manager while crews are in the field."
      },
      {
        "question": "Can the Ghost handle emergency and scheduled tree work?",
        "answer": "Yes. The Ghost asks what the tree problem is (storm damage, dead tree, trimming, stump), collects property details and urgency, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a tree service caller wants a quote over the phone?",
        "answer": "The Ghost asks for tree type, size, and location on the property, writes it up with urgency, and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing and schedules the estimate."
      },
      {
        "question": "Do tree service companies need this if they already have a website?",
        "answer": "If your site doesn’t capture removal and trimming requests on a homeowner’s phone and missed calls go to voicemail, yes. Ghost System installs a mobile capture site plus missed and after-hours answering."
      },
      {
        "question": "Does the Ghost answer every tree service call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing tree service calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "pool-spa",
    "name": "Pool & spa",
    "mode": "estimate",
    "seoTitle": "Pool and Spa Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for pool and spa companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Pool and spa answering service",
    "h1": "Answering service for pool and spa companies",
    "hook": "Pool and spa: equipment and green-pool calls answered on a Saturday.",
    "lede": "Pumps fail on the hottest weekend and owners call around. The Ghost answers what you miss, asks what the equipment is doing, and sends it to you along with weekly service and remodel inquiries.",
    "hero": {
      "src": "/daylight/img/trades/pool-spa/pool-spa-hero.jpg",
      "alt": "Pool technician kneeling at the pump and filter beside a backyard pool"
    },
    "scene": {
      "src": "/daylight/img/trades/pool-spa/pool-spa-scene.jpg",
      "alt": "Backyard pool with patio chairs set out for a party, homeowner at the edge on the phone"
    },
    "sampleCall": {
      "time": "10:20 AM",
      "label": "Green pool",
      "rows": [
        [
          "Problem",
          "Pool turned green, party on Sunday"
        ],
        [
          "Where",
          "Backyard in-ground pool"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for pool and spa contractors do?",
    "answer": "An answering service for pool and spa contractors picks up the calls you miss and the ones after hours: pump or heater failed, opening, and weekly service plan. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where pool and spa calls leak",
    "leaks": [
      "Service and remodel inquiries evenings and weekends",
      "Equipment failure calls that hit voicemail",
      "Brochure sites with no mobile request path",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Seasonal peaks and equipment failures don’t respect office hours. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Weekly service plan, resurfacing, new spa.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Opening, closing, filter clean.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Pump or heater failed, leak, green pool before an event.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "What is the equipment doing?",
      "Pool, spa, or both?",
      "Any event or deadline?",
      "Address and gate access"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for pool and spa companies",
      "body": [
        "Opening season and the first heat wave. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The pool company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"pool company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Green pool call: homeowner just got back from vacation and the water is algae soup, needs service before a party next weekend.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday evening",
        "call": "Pool remodel inquiry: wants to add a spa and resurface, comparing quotes from three contractors.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Friday afternoon",
        "call": "Pump failure call that comes in while you’re vacuuming another pool: water stopped circulating overnight.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Service routes or remodel: who is this for?",
        "answer": "Both. If the leak is phones and a weak mobile capture site, Ghost System sets up your website and phone coverage in 72 business hours after intake and access."
      },
      {
        "question": "Can the Ghost handle pool service and remodel calls?",
        "answer": "Yes. The Ghost asks what the pool problem or project is (green water, equipment failure, remodel, new build), collects property and timing details, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a pool caller wants pricing over the phone?",
        "answer": "The Ghost collects the service issue or remodel scope, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with pricing and schedules the site visit."
      },
      {
        "question": "Do pool companies need this if they run routes?",
        "answer": "Yes. When you’re on your route and can’t answer, missed service and remodel calls get written up and sent to you so you can follow up between stops or at the end of the day."
      },
      {
        "question": "Does the Ghost answer every pool call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing pool and spa calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "foundation-waterproofing",
    "name": "Foundation & waterproofing",
    "mode": "emergency",
    "seoTitle": "Foundation and Waterproofing Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for foundation and waterproofing contractors. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Foundation and waterproofing answering service",
    "h1": "Answering service for foundation and waterproofing contractors",
    "hook": "Foundation and waterproofing: basement-leak calls answered during the storm.",
    "lede": "Basements leak while it is raining, often at night. The Ghost answers what you miss, asks where the water is and how much, and sends it to you to schedule the inspection.",
    "hero": {
      "src": "/daylight/img/trades/foundation-waterproofing/foundation-waterproofing-hero.jpg",
      "alt": "Crew member laying drain pipe in a gravel trench along a basement wall under work lights"
    },
    "scene": {
      "src": "/daylight/img/trades/foundation-waterproofing/foundation-waterproofing-scene.jpg",
      "alt": "Homeowner shining a flashlight on water seeping through a crack in a basement wall"
    },
    "sampleCall": {
      "time": "9:10 PM",
      "label": "Basement water",
      "rows": [
        [
          "Problem",
          "Water coming through a wall crack in the rain"
        ],
        [
          "Where",
          "Basement, back wall"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does a waterproofing answering service do?",
    "answer": "An answering service for foundation and waterproofing companies picks up the calls you miss and the ones after hours: water coming in now, wall crack, and waterproofing system. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where foundation and waterproofing calls leak",
    "leaks": [
      "Basement leak calls during and after storms",
      "Inspection requests that die overnight",
      "High-ticket estimate forms that don’t work on mobile",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Water in the basement makes every unanswered call expensive. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "Water coming in now, sump pump failed.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Wall crack, damp smell, white residue on walls.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "Waterproofing system, foundation repair, crawlspace quote.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Is water coming in now, and where?",
      "Finished or unfinished basement?",
      "Is there a sump pump, and is it running?",
      "Best time for an inspection"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for foundation and waterproofing contractors",
      "body": [
        "Heavy rain weeks and spring thaw. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The waterproofing company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"waterproofing company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Sunday morning",
        "call": "Basement leak call after overnight rain: water is seeping through the foundation wall and the sump pump can’t keep up.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Wednesday evening",
        "call": "Foundation inspection request: cracks in the basement wall and doors are sticking, homeowner wants quotes from three contractors.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Friday afternoon",
        "call": "Crawlspace waterproofing inquiry that comes in while you’re pouring footer: lead came from a referral.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Is this only for emergency waterproofing?",
        "answer": "Emergency and planned foundation and waterproofing work both fit: Ghost System covers the capture site and missed-call path so quotes don’t die overnight."
      },
      {
        "question": "Can the Ghost handle foundation and waterproofing calls?",
        "answer": "Yes. The Ghost asks what the water or foundation problem is (basement leak, cracks, sump pump, crawlspace), collects property details, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a waterproofing caller wants pricing over the phone?",
        "answer": "The Ghost explains that foundation and waterproofing pricing needs an inspection, collects the problem details and property info, writes it up, and hands off by message to your assigned lead manager. Your lead manager schedules the inspection."
      },
      {
        "question": "Do foundation contractors get more calls after storms?",
        "answer": "Heavy rain creates basement leak emergencies. Homeowners call when they see water: evenings, nights, weekends. Missed calls go to the next foundation contractor that answers."
      },
      {
        "question": "Does the Ghost answer every foundation and waterproofing call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing foundation and waterproofing calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "remodeling",
    "name": "Remodeling",
    "mode": "estimate",
    "seoTitle": "Remodeling Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for remodeling contractors. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Remodeling answering service",
    "h1": "Answering service for remodeling contractors",
    "hook": "Remodelers: kitchen and bath inquiries answered the night they call.",
    "lede": "Remodel buyers call after work, and the first contractor who calls back sets the tone. The Ghost answers what you miss, gets the room, the scope and the budget range, and sends it to you to book the consult.",
    "hero": {
      "src": "/daylight/img/trades/remodeling/remodeling-hero.jpg",
      "alt": "Contractor and homeowner walking through a gutted kitchen with exposed studs"
    },
    "scene": {
      "src": "/daylight/img/trades/remodeling/remodeling-scene.jpg",
      "alt": "Homeowner on a sofa in the evening looking at kitchen ideas on a tablet, tile samples on the table"
    },
    "sampleCall": {
      "time": "9:05 PM",
      "label": "Kitchen inquiry",
      "rows": [
        [
          "Problem",
          "Full kitchen remodel, wants a walkthrough"
        ],
        [
          "Where",
          "Kitchen and dining room"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for remodeling and renovation companies do?",
    "answer": "An answering service for remodeling and renovation companies picks up the calls you miss and the ones after hours: water damage that needs a rebuild, small repair, and kitchen. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where remodeling calls leak",
    "leaks": [
      "Kitchen and bath consult requests after showroom hours",
      "Design-lead follow-ups that stall for days",
      "Portfolio sites that don’t capture a consult on mobile",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "High-ticket consults go to whoever responds first. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Kitchen, bath, addition, whole-home design consult.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Small repair, punch list, tile fix.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Water damage that needs a rebuild, failed shower.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Which room, and what do they want changed?",
      "Rough budget range?",
      "Timeline or deadline?",
      "Best time for a site visit"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for remodeling contractors",
      "body": [
        "New year and spring planning. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The remodeler who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"remodeler near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Kitchen remodel inquiry: homeowner wants to gut and rebuild before the holidays, comparing quotes from four contractors.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday evening",
        "call": "Bathroom renovation call: small master bath needs a walk-in shower and new tile, and the homeowner has a budget in mind.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday afternoon",
        "call": "Whole-house remodel follow-up that comes in while you’re on a job walk: lead came from a Houzz search.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "We’re not an emergency trade: do we still need this?",
        "answer": "If consults and estimates come by phone and your site doesn’t capture a request on mobile, yes. Ghost System is for the leak, not only for burst pipes."
      },
      {
        "question": "Can the Ghost handle kitchen and bath remodel calls?",
        "answer": "Yes. The Ghost asks what rooms the homeowner wants to remodel, the scope (cosmetic or gut) and timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a remodel caller wants pricing over the phone?",
        "answer": "The Ghost collects the project scope, room sizes, and budget range, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back to schedule the design consult."
      },
      {
        "question": "Do remodeling contractors lose jobs to missed calls?",
        "answer": "High-ticket remodels have long sales cycles, but the initial contact matters. Homeowners call multiple contractors: whoever responds first and schedules the consult gets the inside track."
      },
      {
        "question": "Does the Ghost answer every remodeling call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing remodeling calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "painting",
    "name": "Painting",
    "mode": "estimate",
    "seoTitle": "Painting Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for painting contractors. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Painting answering service",
    "h1": "Answering service for painting contractors",
    "hook": "Painters: estimate requests answered while you are on a ladder.",
    "lede": "Painting jobs are won on response time and a clear quote. The Ghost answers what you miss, gets interior or exterior, rooms and timeline, and sends it to you to schedule the walk-through.",
    "hero": {
      "src": "/daylight/img/trades/painting/painting-hero.jpg",
      "alt": "House painter on a ladder cutting in white trim on a two-story exterior"
    },
    "scene": {
      "src": "/daylight/img/trades/painting/painting-scene.jpg",
      "alt": "Homeowner holding paint swatches against a living room wall"
    },
    "sampleCall": {
      "time": "6:30 PM",
      "label": "Estimate request",
      "rows": [
        [
          "Problem",
          "Exterior repaint, peeling trim"
        ],
        [
          "Where",
          "Two-story house, all sides"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for painting contractors do?",
    "answer": "An answering service for painting contractors picks up the calls you miss and the ones after hours: move-out deadline, touch-ups, and full exterior. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where painting calls leak",
    "leaks": [
      "Interior/exterior estimate requests evenings",
      "Quote follow-ups that never get a text-back",
      "Gallery sites with no mobile capture",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Seasonal painting demand rewards a fast write-up, not pretty portfolios alone. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Full exterior, whole interior, commercial repaint.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Touch-ups, one room, cabinets.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Move-out deadline, stain after a leak repair.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Interior, exterior, or cabinets?",
      "How many rooms or stories?",
      "Deadline?",
      "Best time for a walk-through"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for painting contractors",
      "body": [
        "Spring and early fall exterior season. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The painter who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"painter near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Exterior painting inquiry: whole house needs scraping, priming, and two coats before winter, homeowner is comparing five bids.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Wednesday evening",
        "call": "Interior painting estimate request: three bedrooms and a living room, wants it done before moving in next month.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Monday afternoon",
        "call": "Cabinet painting call that comes in while you’re on a ladder: kitchen cabinets need refinishing, and the homeowner has a budget in mind.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Interior and exterior shops?",
        "answer": "Both. Owner-led painting companies that lose jobs to missed calls and weak mobile capture are the fit."
      },
      {
        "question": "Can the Ghost handle painting estimate requests?",
        "answer": "Yes. The Ghost asks what surfaces need painting (interior, exterior, cabinets), how many rooms or square feet, and the timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a painting caller wants pricing over the phone?",
        "answer": "The Ghost collects the project scope, square footage or room count, and paint preference, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing."
      },
      {
        "question": "Do painting contractors need this if they already have a website?",
        "answer": "If your site doesn’t capture estimate requests on a homeowner’s phone and missed calls go to voicemail, yes. Ghost System installs a mobile capture site plus missed and after-hours answering."
      },
      {
        "question": "Does the Ghost answer every painting call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing painting calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "flooring",
    "name": "Flooring",
    "mode": "estimate",
    "seoTitle": "Flooring Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for flooring companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Flooring answering service",
    "h1": "Answering service for flooring companies",
    "hook": "Flooring: measure requests answered after the showroom closes.",
    "lede": "Move-in and remodel deadlines push people to call in the evening. The Ghost answers what you miss, gets the floor type, rooms and timeline, and sends it to you to set the measure.",
    "hero": {
      "src": "/daylight/img/trades/flooring/flooring-hero.jpg",
      "alt": "Flooring installer on knee pads fitting vinyl plank in an empty living room"
    },
    "scene": {
      "src": "/daylight/img/trades/flooring/flooring-scene.jpg",
      "alt": "Homeowner on the phone in a room of moving boxes, looking down at worn carpet"
    },
    "sampleCall": {
      "time": "7:55 PM",
      "label": "Measure request",
      "rows": [
        [
          "Problem",
          "Replace worn carpet before move-in"
        ],
        [
          "Where",
          "Living room and two bedrooms"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for flooring companies do?",
    "answer": "An answering service for flooring companies picks up the calls you miss and the ones after hours: water-damaged floor, repair, and whole-home install. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where flooring calls leak",
    "leaks": [
      "Measure and install requests after store hours",
      "Showroom leads that never get a callback",
      "Catalog sites that don’t capture a request on a phone",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Move-in and remodel timelines punish slow first response. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Whole-home install, LVP, hardwood, tile.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Repair, refinishing, a few boards.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Water-damaged floor, move-in deadline.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "What floor type, and which rooms?",
      "Rough square footage?",
      "Move-in or deadline date?",
      "Best time for a measure"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for flooring companies",
      "body": [
        "Move-in season and before the holidays. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The flooring company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"flooring company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday afternoon",
        "call": "Hardwood flooring inquiry: homeowner wants to replace carpet in three bedrooms before moving in, comparing quotes from four stores.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday evening",
        "call": "LVP install request: kitchen, living room, and hallway need new flooring, move-in is in three weeks.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday morning",
        "call": "Tile flooring call that comes in while you’re on a measure: bathroom floor needs replacing after a leak.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Retail showroom or mobile installer?",
        "answer": "Either: if the phone and mobile site are the leak, Ghost System sets up your website and inquiry handling and covers missed calls."
      },
      {
        "question": "Can the Ghost handle flooring measure requests?",
        "answer": "Yes. The Ghost asks what rooms need flooring, the type (hardwood, LVP, tile, carpet) and the timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a flooring caller wants pricing over the phone?",
        "answer": "The Ghost collects the flooring type, square footage or room count, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing and schedules the measure."
      },
      {
        "question": "Do flooring companies lose jobs to missed calls?",
        "answer": "Move-in deadlines create urgency. Homeowners and landlords call multiple flooring stores: whoever answers and schedules the measure first gets the inside track on the install."
      },
      {
        "question": "Does the Ghost answer every flooring call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing flooring calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "landscaping",
    "name": "Landscaping",
    "mode": "estimate",
    "seoTitle": "Landscaping Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for landscaping companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Landscaping answering service",
    "h1": "Answering service for landscaping companies",
    "hook": "Landscapers: spring and design inquiries answered while crews are on site.",
    "lede": "Spring and storm seasons flood the phone while your crews are out. The Ghost answers what you miss, gets the job type, yard size and timeline, and sends it to you to quote.",
    "hero": {
      "src": "/daylight/img/trades/landscaping/landscaping-hero.jpg",
      "alt": "Landscape crew laying pavers for a backyard patio"
    },
    "scene": {
      "src": "/daylight/img/trades/landscaping/landscaping-scene.jpg",
      "alt": "Bare new-construction backyard with patchy sod at dusk, homeowner at the back door"
    },
    "sampleCall": {
      "time": "6:40 PM",
      "label": "Design inquiry",
      "rows": [
        [
          "Problem",
          "New patio and sod for a bare backyard"
        ],
        [
          "Where",
          "Backyard, new build"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for landscaping and lawn companies do?",
    "answer": "An answering service for landscaping and lawn companies picks up the calls you miss and the ones after hours: storm cleanup, lawn care, and hardscape. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where landscaping calls leak",
    "leaks": [
      "Design and lawn leads that call while crews are on-site",
      "Seasonal quote requests nights and weekends",
      "Weak mobile sites in new-construction suburbs",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Spring and storm seasons flood the phone. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Hardscape, patio, full design and install.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Lawn care, cleanup, seasonal service.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Storm cleanup, drainage problem, fallen debris.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Maintenance or a project?",
      "Front, back, or both, and rough size?",
      "Timeline?",
      "Best time for a site visit"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for landscaping companies",
      "body": [
        "Spring rush and storm cleanup. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The landscaper who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"landscaper near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Landscape design inquiry: homeowner wants a patio, fire pit, and plantings before summer, comparing quotes from three companies.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Wednesday evening",
        "call": "Lawn care estimate request: new subdivision house needs mowing and fertilization starting next month.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Monday afternoon",
        "call": "Hardscape call that comes in while your crew is planting: driveway and walkway need pavers, and the homeowner has a budget in mind.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Lawn care only or design-build?",
        "answer": "Both. Phone-led landscaping, lawn, and hardscape shops with weak mobile capture are in scope."
      },
      {
        "question": "Can the Ghost handle landscaping and lawn care calls?",
        "answer": "Yes. The Ghost asks what the project is (mowing, design, hardscape, plantings), collects property size and timing, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a landscaping caller wants pricing over the phone?",
        "answer": "The Ghost collects the project scope, lot size or square footage, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing."
      },
      {
        "question": "Do landscaping companies need this during busy season?",
        "answer": "Spring and summer flood the phone with design and lawn leads. When crews are on-site all day, missed calls get answered, written up, and sent to you so you can follow up evenings."
      },
      {
        "question": "Does the Ghost answer every landscaping call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing landscaping calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "concrete-paving",
    "name": "Concrete & paving",
    "mode": "estimate",
    "seoTitle": "Concrete and Paving Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for concrete and paving contractors. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Concrete and paving answering service",
    "h1": "Answering service for concrete and paving contractors",
    "hook": "Concrete and paving: driveway and slab quotes answered while you pour.",
    "lede": "Weather windows and builder schedules reward the contractor who answers first. The Ghost answers what you miss, gets the job type, size and deadline, and sends it to you to quote.",
    "hero": {
      "src": "/daylight/img/trades/concrete-paving/concrete-paving-hero.jpg",
      "alt": "Concrete finisher bull-floating a fresh driveway pour in early morning light"
    },
    "scene": {
      "src": "/daylight/img/trades/concrete-paving/concrete-paving-scene.jpg",
      "alt": "Cracked, heaved asphalt driveway with weeds in the seams in front of a house"
    },
    "sampleCall": {
      "time": "5:50 PM",
      "label": "Estimate request",
      "rows": [
        [
          "Problem",
          "Cracked, heaved driveway, wants it replaced"
        ],
        [
          "Where",
          "Front driveway, two cars wide"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for concrete and paving companies do?",
    "answer": "An answering service for concrete and paving companies picks up the calls you miss and the ones after hours: city repair notice, crack repair, and driveway. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where concrete and paving calls leak",
    "leaks": [
      "Driveway and flatwork quotes after hours",
      "Builder and homeowner leads that go cold",
      "Sites that don’t capture a job address on mobile",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Weather windows and builder schedules reward a fast write-up. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "Driveway, patio, sidewalk, commercial flatwork.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Crack repair, small slab.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "City repair notice, trip hazard.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Driveway, patio, sidewalk, or other?",
      "Rough size?",
      "Any deadline or notice?",
      "Address and best time"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for concrete and paving contractors",
      "body": [
        "Spring through fall pour season. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The concrete contractor who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"concrete contractor near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Driveway inquiry: homeowner wants to replace cracked asphalt with concrete, comparing quotes from four contractors.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday afternoon",
        "call": "Patio slab estimate request: backyard needs a 20x20 pad for a pergola, wants it poured before Memorial Day.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday evening",
        "call": "Sidewalk repair call that comes in while you’re finishing a pour: city violation notice, needs fixed in two weeks.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Residential flatwork or commercial lots?",
        "answer": "Both fit when the leak is missed calls and a site that doesn’t convert on mobile."
      },
      {
        "question": "Can the Ghost handle concrete and paving calls?",
        "answer": "Yes. The Ghost asks what needs poured or paved (driveway, patio, sidewalk, parking lot), collects dimensions and timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a concrete caller wants pricing over the phone?",
        "answer": "The Ghost collects the project type, square footage or dimensions, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with ballpark pricing."
      },
      {
        "question": "Do concrete contractors lose jobs to weather delays?",
        "answer": "Weather windows create urgency. Homeowners and builders call when conditions are right: missed calls during pour days go to the next concrete contractor that answers."
      },
      {
        "question": "Does the Ghost answer every concrete and paving call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing concrete and paving calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "fencing",
    "name": "Fencing",
    "mode": "estimate",
    "seoTitle": "Fencing Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for fence companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Fencing answering service",
    "h1": "Answering service for fence companies",
    "hook": "Fence companies: evening estimate requests answered first.",
    "lede": "New homeowners shop for fences after work and call several companies. The Ghost answers what you miss, gets the length, material and deadline, and sends it to you.",
    "hero": {
      "src": "/daylight/img/trades/fencing/fencing-hero.jpg",
      "alt": "Fence installer checking a new cedar post with a level in a backyard"
    },
    "scene": {
      "src": "/daylight/img/trades/fencing/fencing-scene.jpg",
      "alt": "Homeowner walking an unfenced backyard property line at dusk with a tape measure and a dog"
    },
    "sampleCall": {
      "time": "7:25 PM",
      "label": "Estimate request",
      "rows": [
        [
          "Problem",
          "New privacy fence before the dog arrives"
        ],
        [
          "Where",
          "Back property line"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for fence companies do?",
    "answer": "An answering service for fence companies picks up the calls you miss and the ones after hours: storm knocked down a section, gate repair, and new privacy fence. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where fencing calls leak",
    "leaks": [
      "Fence estimate requests evenings in new subdivisions",
      "Storm repair calls that hit voicemail",
      "Thin sites with no request path",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "New-build metros create evening estimate demand. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Estimate",
        "examples": "New privacy fence, vinyl, wood, chain link.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      },
      {
        "kind": "Service",
        "examples": "Gate repair, a few panels.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Urgent",
        "examples": "Storm knocked down a section, dog can get out.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "New fence or repair?",
      "Rough length and height?",
      "Material?",
      "Deadline and address"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for fence companies",
      "body": [
        "Spring and after windstorms. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The fence company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"fence company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Saturday morning",
        "call": "Privacy fence inquiry: new subdivision backyard needs a 6-foot wood fence before the housewarming party, comparing quotes from five companies.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Tuesday evening",
        "call": "Storm repair call: wind knocked down 40 feet of fence last night, needs rebuilt this week.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Thursday afternoon",
        "call": "Chain-link estimate request that comes in while you’re digging post holes: landlord needs a rental property fenced before new tenants move in.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Wood, vinyl, or iron: does it matter?",
        "answer": "No. If you take jobs by phone and lose them to voicemail or a weak mobile site, Ghost System is the install."
      },
      {
        "question": "Can the Ghost handle fence estimate requests?",
        "answer": "Yes. The Ghost asks what type of fence (wood, vinyl, chain-link, iron), how many linear feet, and the timeline, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if a fence caller wants pricing over the phone?",
        "answer": "The Ghost collects the fence type, linear footage or yard dimensions, and timeline, writes it up, and hands off by message to your assigned lead manager. Your lead manager calls back with rough pricing."
      },
      {
        "question": "Do fence companies get more calls in spring?",
        "answer": "New subdivisions and spring weather create fence inquiry spikes. Homeowners call evenings after work: missed calls go to the next fence company that answers and writes up the quote."
      },
      {
        "question": "Does the Ghost answer every fence call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing fencing calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "locksmith",
    "name": "Locksmith",
    "mode": "emergency",
    "seoTitle": "Locksmith Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for locksmiths. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Locksmith answering service",
    "h1": "Answering service for locksmiths",
    "hook": "Locksmiths: lockout calls answered when they happen.",
    "lede": "Lockouts are first-to-answer jobs, often at night. The Ghost answers what you miss, gets the location and what is locked, and sends it to you right away.",
    "hero": {
      "src": "/daylight/img/trades/locksmith/locksmith-hero.jpg",
      "alt": "Locksmith with a headlamp working on a front door lock at night, tool case open"
    },
    "scene": {
      "src": "/daylight/img/trades/locksmith/locksmith-scene.jpg",
      "alt": "Person locked out beside a car in a dark parking lot at night, phone to ear"
    },
    "sampleCall": {
      "time": "11:40 PM",
      "label": "Lockout",
      "rows": [
        [
          "Problem",
          "Locked out of the car, keys inside"
        ],
        [
          "Where",
          "Grocery store parking lot"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for locksmith companies do?",
    "answer": "An answering service for locksmith companies picks up the calls you miss and the ones after hours: house or car lockout, rekey after a move, and smart lock install. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where locksmith calls leak",
    "leaks": [
      "Lockout calls nights and weekends",
      "Rekey and access jobs that need an instant write-up",
      "Directory-dependent shops with no owned capture site",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Lockouts are pure after-hours, first-to-answer jobs. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "House or car lockout.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Rekey after a move, broken key.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "Smart lock install, access control quote.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "House, car, or business?",
      "Where are they right now?",
      "Anyone or anything locked inside?",
      "Callback number"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for locksmiths",
      "body": [
        "Nights and weekends all year. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The locksmith who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"locksmith near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Friday night",
        "call": "Lockout call: homeowner locked their keys in the car at a restaurant parking lot, needs service now.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Sunday morning",
        "call": "House lockout: elderly homeowner is locked out and sitting on the porch, needs a locksmith within the hour.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Tuesday afternoon",
        "call": "Rekey request that comes in while you’re on another job: new homeowner needs locks changed before moving in Friday.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Mobile locksmith or shop-based?",
        "answer": "Mobile-first locksmiths especially. Ghost System covers missed and after-hours answering and a live capture website you own."
      },
      {
        "question": "Can the Ghost handle emergency lockout calls?",
        "answer": "Yes. The Ghost asks what the lockout situation is (car, house, business), where the person is, and how urgent, writes it up, and sends it to your assigned on-call lead manager by text or CRM alert immediately."
      },
      {
        "question": "What if a lockout caller needs service right now?",
        "answer": "The Ghost collects the lockout details and location, writes it up, and hands off by message to your assigned lead manager instantly. Your lead manager decides whether you can roll now or give an ETA."
      },
      {
        "question": "Do locksmith companies need this if they’re listed on directories?",
        "answer": "Directories send calls, but if those calls go to voicemail, the job goes to the next locksmith. Ghost System answers missed and after-hours calls so you don’t lose emergency jobs to competitors."
      },
      {
        "question": "Does the Ghost answer every locksmith call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing locksmith calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  },
  {
    "slug": "appliance-repair",
    "name": "Appliance repair",
    "mode": "emergency",
    "seoTitle": "Appliance Repair Answering Service + Website | Service Ghost",
    "metaDescription": "Answering service and website for appliance repair companies. Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours.",
    "eyebrow": "Appliance repair answering service",
    "h1": "Answering service for appliance repair companies",
    "hook": "Appliance repair: the after-dinner breakdown call gets answered.",
    "lede": "Washers and fridges fail in the evening, when your techs are done for the day. The Ghost answers what you miss, gets the appliance, the brand and the problem, and sends it to you to schedule.",
    "hero": {
      "src": "/daylight/img/trades/appliance-repair/appliance-repair-hero.jpg",
      "alt": "Appliance technician testing the wiring of an open built-in appliance with a multimeter in a home kitchen"
    },
    "scene": {
      "src": "/daylight/img/trades/appliance-repair/appliance-repair-scene.jpg",
      "alt": "Front-load washer full of standing water and wet clothes in a laundry room"
    },
    "sampleCall": {
      "time": "7:30 PM",
      "label": "Washer repair",
      "rows": [
        [
          "Problem",
          "Washer stopped mid cycle, full of water"
        ],
        [
          "Where",
          "Laundry room, front-load washer"
        ],
        [
          "Callback",
          "Number confirmed"
        ],
        [
          "Sent to",
          "Your lead manager, by text"
        ]
      ]
    },
    "answerQuestion": "What does an answering service for appliance repair companies do?",
    "answer": "An answering service for appliance repair companies picks up the calls you miss and the ones after hours: fridge not cooling, dishwasher not draining, and install. It gets the details and sends them to your assigned lead manager by text, Slack, email or CRM alert, instead of voicemail.",
    "leaksHeading": "Where appliance repair calls leak",
    "leaks": [
      "Same-week repair requests after dinner",
      "Booking links that don’t work on mobile",
      "Missed calls while techs are on prior jobs",
      "Missed calls that go to voicemail while you are on a job"
    ],
    "leaksNote": "Broken appliances create evening call spikes. Most callers won't leave a voicemail. They call the next number.",
    "callTypes": [
      {
        "kind": "Emergency",
        "examples": "Fridge not cooling, washer full of water.",
        "ghost": "Answered when you miss it or after hours. Details taken and sent to your lead manager right away."
      },
      {
        "kind": "Service",
        "examples": "Dishwasher not draining, dryer not heating.",
        "ghost": "Written up with the address and the problem, and sent to your lead manager for the next open slot."
      },
      {
        "kind": "Estimate",
        "examples": "Install, replacement advice.",
        "ghost": "Estimate request written up and followed up so the quote doesn't go cold."
      }
    ],
    "asksIntro": "The Ghost asks the questions you would ask, in plain words, then writes it up or flags it for your lead manager.",
    "asks": [
      "Name and a callback number",
      "Which appliance and brand?",
      "What is it doing?",
      "How urgent: food spoiling, water standing?",
      "Address and best time"
    ],
    "season": {
      "eyebrow": "Busy season",
      "heading": "Busy season for appliance repair companies",
      "body": [
        "Holidays and summer heat. That is when calls stack up while every crew is already busy.",
        "The Ghost answers those calls the same way at 7 AM as at 7 PM, writes up what can wait, and sends what can't to your lead manager."
      ]
    },
    "estimate": {
      "heading": "Estimate follow-up",
      "body": [
        "The appliance repair company who responds first, and follows up, gets a fair shot at the job.",
        "Estimate requests get written up with the details the homeowner gave, and followed up, so they do not sit cold in a voicemail box."
      ]
    },
    "getCards": [
      {
        "title": "Phone agent on your lines",
        "body": "Missed calls and after-hours calls get answered, written up, and sent to you. Your lead manager gets the details."
      },
      {
        "title": "A website you own",
        "body": "Built for a homeowner on a phone. A clear call button, service pages, and an estimate request form. Forms go to your CRM."
      },
      {
        "title": "Google Business Profile cleanup",
        "body": "Categories, services, photos and the review path fixed, so \"appliance repair company near me\" sends the call to you."
      },
      {
        "title": "Estimate follow-up",
        "body": "Estimate requests get followed up, so they don't sit cold."
      }
    ],
    "examples": [
      {
        "when": "Wednesday evening",
        "call": "Washer repair call: machine won’t drain and the homeowner has a wet load sitting inside, needs service this week.",
        "ghost": "Answered, written up with the details, and sent to your lead manager."
      },
      {
        "when": "Saturday morning",
        "call": "Refrigerator repair inquiry: fridge stopped cooling overnight and food is warming up, needs same-day or Sunday service.",
        "ghost": "Written up with the scope and timeline, then followed up."
      },
      {
        "when": "Monday afternoon",
        "call": "Dishwasher estimate request that comes in while you’re diagnosing another appliance, not draining, homeowner wants it fixed before Thanksgiving.",
        "ghost": "Taken while you work, written up, and sent to you."
      }
    ],
    "faqs": [
      {
        "question": "Residential only?",
        "answer": "Residential and light commercial appliance repair shops that live on the phone both fit."
      },
      {
        "question": "Can the Ghost handle appliance repair scheduling?",
        "answer": "Yes. The Ghost asks what appliance is broken (washer, dryer, fridge, oven, dishwasher), what it’s doing wrong, and the urgency, writes it up, and sends it to your assigned lead manager by text or CRM alert."
      },
      {
        "question": "What if an appliance repair caller wants same-day service?",
        "answer": "The Ghost collects the appliance problem and urgency, writes it up, and hands off by message to your assigned lead manager. Your lead manager checks your schedule and calls back with availability."
      },
      {
        "question": "Do appliance repair companies lose jobs to missed calls?",
        "answer": "Broken appliances are homeowner emergencies. When dinner is in the oven and it stops working, they call: evenings, nights, weekends. Missed calls go to the next appliance repair company that answers."
      },
      {
        "question": "Does the Ghost answer every appliance repair call?",
        "answer": "No. The Ghost answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you."
      }
    ],
    "closer": "Stop losing appliance repair calls to voicemail.",
    "related": [
      {
        "href": "/for/roofing",
        "label": "Roofing"
      },
      {
        "href": "/for/plumbing",
        "label": "Plumbing"
      },
      {
        "href": "/for/hvac",
        "label": "HVAC"
      },
      {
        "href": "/ghost-system",
        "label": "Ghost System"
      },
      {
        "href": "/pricing",
        "label": "Pricing"
      }
    ]
  }
]
