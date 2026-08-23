export const collectedAt = "2026-08-22T22:17:15.729Z";

export const business = {
  name: "Athletes Performance Training (APT)",
  domain: "aptspeed.com",
  url: "https://aptspeed.com/",
  verticalNote:
    "Youth soccer / performance training in Coconut Creek, FL — not roofing, HVAC, plumbing, or electrical. Job Leak dimensions are applied to session, camp, and Pathway enrollments.",
  phone: "(954) 800-5315",
  emails: ["aptspeed@gmail.com", "info@aptspeed.com", "training@aptspeed.com"],
  addresses: [
    {
      source: "Homepage footer",
      value: "4801 Johnson Road Suite 1, Coconut Creek, FL 33073",
    },
    {
      source: "Setmore booking + some inner pages",
      value: "Suite 2 / 4801 Johnson Road, Coconut Creek, FL 33073",
    },
    {
      source: "Google Maps / camps / technical pages",
      value: "4811 Lyons Technology Parkway Suite 1, Coconut Creek, FL 33073",
    },
    {
      source: "Homepage camp block",
      value: "Lakeside Park, 5555 Regency Lakes Blvd, Coconut Creek, FL 33073 (Field May Change)",
    },
    {
      source: "Homepage camp block",
      value: "Broward College South Gymnasium, 7200 Pines Blvd, Pembroke Pines, FL 33024",
    },
  ],
  founder: "DJ Lima",
  staffVisible: [
    "DJ Lima — Founder / Owner",
    "Richard Kerster — Lead physical trainer",
    "Sekani Sinclair, Stefan Jerome, Mike Polo, Marc Lyon, Worshly Lima — trainers",
    "Mike Nieves — Director of operations",
    "Santia Lima — Administration and billing",
    "Danny Villegas — Strategic planning / HR",
  ],
};

export const lighthouseMobile = {
  version: "12.6.0",
  formFactor: "mobile" as const,
  finalUrl: "https://aptspeed.com/",
  scores: {
    performance: 60,
    accessibility: 92,
    bestPractices: 79,
    seo: 85,
  },
  vitals: {
    fcp: "2.3 s",
    lcp: "15.2 s",
    tbt: "250 ms",
    cls: "0.009",
    speedIndex: "8.3 s",
    tti: "15.6 s",
    ttfb: "660 ms",
  },
  payloadKiB: 76796,
  lcpElement:
    "Elementor background slideshow image (div.elementor-background-slideshow__slide__image). 87% of LCP was load delay (13.3 s).",
  heavyFiles: [
    {
      url: "https://aptspeed.com/wp-content/uploads/2026/04/Team-vs-Team-Horizontal.mp4",
      note: "~49.4 MB MP4 on the homepage",
    },
    {
      url: "https://aptspeed.com/wp-content/uploads/2025/08/Reel_08_APT_HYPE.mp4",
      note: "Second homepage MP4",
    },
  ],
  unusedJsKiB: 670,
  renderBlockingMs: 1240,
  thirdParties: [
    "Google Tag Manager (GTM-NQD6Q3VM, GT-T5J9WBP, G-EW8NKZYK95)",
    "Facebook Pixel 2532328053834184",
    "Jetpack / WordPress.com stats",
  ],
  seoFlags: {
    metaDescriptionPresent: true,
    metaDescriptionQuality:
      "Auto-scraped nav chrome: starts with “Instagram Facebook-f Google Youtube…”",
    crawlableAnchors: false,
    descriptiveLinkText: false,
    structuredData: false,
  },
  captchaNote:
    "A second Lighthouse run and most non-browser crawlers were sent to SiteGround /sgcaptcha with x-robots-tag: noindex. Scores above are from a Chrome session that reached the real homepage.",
};

export type Severity = "High" | "Medium" | "Low";
export type Priority = "P1" | "P2" | "P3" | "P4";

export type Finding = {
  issue: string;
  impact: Severity;
  evidence: string;
  fix: string;
  priority: Priority;
};

export const jobLeakDims = [
  {
    id: "JL1",
    name: "Speed & first impression",
    score: 2,
    max: 10,
    evidence:
      "Lighthouse mobile Performance 60. LCP 15.2 s (fail), Speed Index 8.3 s, TTI 15.6 s, TTFB 660 ms. Homepage transferred ~75 MB, led by two MP4s and an Elementor slideshow LCP.",
  },
  {
    id: "JL2",
    name: "Phone / tap-to-call",
    score: 5,
    max: 10,
    evidence:
      "Header phone is an icon-only tel:954-800-5315 link. Footer shows (954)-800-5315 as plain text, not a link. Sticky bar has a “Phone” tel link. Number is not visible in the first screen of copy.",
  },
  {
    id: "JL3",
    name: "Booking / form capture",
    score: 4,
    max: 10,
    evidence:
      "Nav “Book Online” exits to aptbookings.setmore.com. Camp registration is two Google Forms. /tryasession/ has a WPForms lead form, but copy says “%80 off”, “edurance”, “evaluted”. Duplicate live pages /tryasession/ and /try-a-session/. No /contact/ page (404).",
  },
  {
    id: "JL4",
    name: "After-hours / missed inquiry",
    score: 2,
    max: 10,
    evidence:
      "No live chat, no missed-call widget, no published hours on the homepage, no after-hours SMS/voicemail capture. SMS opt-in exists only on the try-a-session form. Parents calling after practice hit a dead line.",
  },
  {
    id: "JL5",
    name: "Offer & CTA",
    score: 5,
    max: 10,
    evidence:
      "Nav “Try a $15 session” is a real offer. Homepage is camp-first (World Cup Summer Soccer Camp). “GROUP TRAINNG” points at /summercamp/. Video analysis and goalkeeper blocks use href-less “CALL FOR MORE INFO” buttons (Lighthouse crawlable-anchors fail).",
  },
  {
    id: "JL6",
    name: "On-site trust",
    score: 4,
    max: 10,
    evidence:
      "About page lists a real staff (DJ Lima founder + trainers). Homepage has a money-back line and no review stars, no GBP embed, no LocalBusiness schema. Privacy/terms live on a Google Drive file. Business email is a Gmail. /privacy-policy and /terms 404.",
  },
  {
    id: "JL7",
    name: "Follow-up / tracking",
    score: 4,
    max: 10,
    evidence:
      "GTM, GA4, and Facebook Pixel are installed. Inbound is split across WPForms, Setmore, and two Google Forms. Newsletter is email-only. Login/checkout/cart/member pages are published and sitemap’d.",
  },
] as const;

export const localDims = [
  {
    id: "LD1",
    name: "Maps / GBP presence",
    score: 4,
    max: 6,
    evidence:
      "Google Place exists (CID 0x1721c40e10bea665). Header links to Maps and a write-a-review URL. Directory scrapers disagree on category (sports club vs personal training vs “medical services”). WellnessLiving listing is unclaimed.",
  },
  {
    id: "LD2",
    name: "Local pack / money keywords",
    score: 3,
    max: 6,
    evidence:
      "site:aptspeed.com and brand queries surface the homepage. For “soccer training Coconut Creek”, Soccer 5, Pro Football Academy USA, Inter Broward CF, and Brazil Soccer Academy occupy the useful slots. APT is present but not dominant.",
  },
  {
    id: "LD3",
    name: "NAP consistency",
    score: 2,
    max: 6,
    evidence:
      "Three facility addresses (4801 Johnson Ste 1, 4801 Johnson Ste 2, 4811 Lyons Technology Pkwy #1) plus two camp fields. Three public emails. Maps directions still route to Lyons Technology while the homepage footer prints Johnson Road.",
  },
  {
    id: "LD4",
    name: "Service & geo pages",
    score: 3,
    max: 6,
    evidence:
      "/technical-training/ and /physical/ exist. No Coconut Creek, Boca, or Pembroke Pines landing pages. /camps/ still sells “2021 Winter Camp” and “APT COVID FAQ”. Sitemap includes login, cart, checkout, staff support, and a second try-a-session URL.",
  },
  {
    id: "LD5",
    name: "Review volume vs market",
    score: 4,
    max: 6,
    evidence:
      "Birdeye reports 67 Google reviews at 4.7. Setmore shows 147 reviews at 5.0. Yelp listing exists (~5 reviews). None of that proof is on the homepage. Competitors in Coconut Creek publish schedules, addresses, and social proof above the fold.",
  },
] as const;

export const jobLeakTotal = jobLeakDims.reduce((n, d) => n + d.score, 0);
export const localTotal = localDims.reduce((n, d) => n + d.score, 0);
export const overall = jobLeakTotal + localTotal; // 42 / 100

export const leaks = [
  {
    id: 1,
    title: "The homepage takes 15 seconds to show the hero",
    fixClass: "Site" as const,
    jobCost:
      "Parents shopping $15 trials and summer camp on a phone bounce before the offer paints. LCP 15.2 s vs a 2.5 s pass. A single evening of camp-ad clicks can burn the budget with almost no form starts.",
    observation:
      "Lighthouse 12.6 mobile on https://aptspeed.com/ (2026-08-22): Performance 60, LCP 15.2 s, Speed Index 8.3 s, TTI 15.6 s, ~75 MB transferred. LCP is an Elementor background slideshow image with 13.3 s of load delay. Two raw MP4s (Team-vs-Team-Horizontal.mp4 ~49 MB plus Reel_08_APT_HYPE.mp4) ride the first load with GTM + Facebook Pixel + jQuery.",
    fix: "Poster image + click-to-play for video. One compressed hero image (WebP/AVIF), no slideshow as LCP. Defer GTM/pixel. Target LCP < 2.5 s and a first-load payload under 2 MB.",
  },
  {
    id: 2,
    title: "After-practice calls go to a dead line",
    fixClass: "Ghost" as const,
    jobCost:
      "Youth-sports demand spikes 5–9 pm. There is no chat, no missed-call text-back, and no hours on the homepage. Those parents book Soccer 5 or PFA instead.",
    observation:
      "Rendered homepage: no chat widget, no missed-call offer, no hours. Phone is an icon. SMS consent lives only on /tryasession/. Booking is a third-party Setmore tab. Camp sign-up is a Google Form that will not text a parent back at 8:40 pm.",
    fix: "Instant SMS on missed call + after-hours bot that books the $15 eval or camp hold. Keep human coaches for the session. Log every inquiry in one inbox.",
  },
  {
    id: 3,
    title: "Three addresses and three booking doors",
    fixClass: "Both" as const,
    jobCost:
      "Google cannot trust which building is the facility. Parents hit Setmore, two Google Forms, or a typo-ridden try-a-session page. Duplicate /tryasession/ and /try-a-session/ split the offer. Jobs leak in the handoff.",
    observation:
      "Homepage footer: 4801 Johnson Road Suite 1. Setmore: Suite 2 / 4801 Johnson. Maps + several pages: 4811 Lyons Technology Pkwy #1. Camp regs: forms.gle/j13TmancPGG9JyDVA and forms.gle/dUU6acE1MRcsKr8j8. WP REST lists both try-session URLs as published. No on-site /contact/.",
    fix: "Pick one facility NAP and 301 everything else. One on-site booking path for trials, camps, and Pathway. Noindex utility pages. Kill the duplicate try page.",
  },
] as const;

export const sku = {
  recommended: "Website Launch",
  price: "$1,997",
  reason:
    "The site is the bottleneck: 15 s LCP, broken sitemap status, auto-generated titles/descriptions, NAP drift, and booking that leaves WordPress. Rebuild the conversion surface first.",
  attach: {
    name: "Ghost Agent",
    price: "$997 setup + $497/mo",
    reason:
      "Even a fast site still misses 5–9 pm parent calls. Ghost texts back, books the $15 session, and stops Setmore/Google Form leakage after hours.",
  },
  alternative: {
    name: "Job Capture",
    price: "$4,997",
    reason:
      "If they want site + missed-call + one inbox in a single project. Heavier than this facility needs on day one.",
  },
};

/** DataForSEO, 23 Aug 2026. Google Ads US volume + Maps local pack around Coconut Creek. */
export const market = {
  collectedAt: "2026-08-23T06:19:00Z",
  source: "DataForSEO Keywords Data + Google Maps SERP",
  location: "Coconut Creek / Coral Springs / Parkland / Pompano Beach, FL",
  brandedSearch: [
    {
      keyword: "soccer 5 coconut creek",
      volume: 1600,
      difficulty: null,
      note: "The cage two miles away. Parents already know the name.",
    },
    {
      keyword: "soccer 5",
      volume: 2900,
      difficulty: null,
      note: "National brand query; Coconut Creek is a named location page.",
    },
    {
      keyword: "weston fc",
      volume: 1900,
      difficulty: null,
      note: "Club brand west of I-75. Parents type the club, not a gym.",
    },
    {
      keyword: "inter miami academy",
      volume: 1300,
      difficulty: 2,
      note: "MLS pathway. 4.5 / 825 reviews at the Fort Lauderdale training center.",
    },
    {
      keyword: "athletes performance training",
      volume: 880,
      difficulty: 12,
      note: "Polluted by the national EXOS / Athletes’ Performance brand. Not APT demand.",
    },
    {
      keyword: "parkland soccer",
      volume: 720,
      difficulty: null,
      note: "Parkland parents search the town + soccer. APT does not appear in that pack.",
    },
    {
      keyword: "south florida football academy",
      volume: 590,
      difficulty: null,
      note: "Named academy brand beating APT on search volume.",
    },
    {
      keyword: "raptors soccer academy",
      volume: 320,
      difficulty: null,
      note: "#1 local pack for “youth soccer training” in Coconut Creek. 4.7 / 47.",
    },
    {
      keyword: "coral springs soccer academy",
      volume: 170,
      difficulty: 13,
      note: "CSSA owns Coral Springs academy intent. 4.6 / 73.",
    },
    {
      keyword: "aptspeed",
      volume: 0,
      difficulty: null,
      note: "Zero branded search. The domain is not a word in anyone’s head.",
    },
  ],
  categorySearch: [
    {
      keyword: "speed and agility training near me",
      volume: 2900,
      difficulty: 0,
    },
    {
      keyword: "sports performance training",
      volume: 2400,
      difficulty: 6,
    },
    {
      keyword: "soccer camp",
      volume: 10,
      difficulty: 42,
      note: "Fort Lauderdale geo is sparse; national KD is 42.",
    },
    {
      keyword: "youth soccer training",
      volume: 10,
      difficulty: 10,
    },
    {
      keyword: "soccer speed training",
      volume: 10,
      difficulty: 0,
      note: "Open. Nobody owns this phrase locally.",
    },
  ],
  localPacks: [
    {
      query: "youth soccer training",
      location: "Coconut Creek, FL",
      aptRank: 14,
      leaders: [
        "Raptors Soccer Academy North Broward",
        "Brazil Soccer Academy",
        "Coral Springs Soccer and Futsal Academy",
        "Soccer 5 Coral Springs - Coconut Creek",
      ],
    },
    {
      query: "soccer academy",
      location: "Coconut Creek, FL",
      aptRank: null,
      leaders: [
        "Raptors Soccer Academy North Broward",
        "Brazil Soccer Academy",
        "Coral Springs Soccer and Futsal Academy",
      ],
    },
    {
      query: "speed and agility training",
      location: "Coconut Creek, FL",
      aptRank: 7,
      leaders: [
        "D1 Training Coral Springs",
        "My Speed Trainer (Lyons Technology)",
        "South Florida Speed School",
        "D1 Training Deerfield Beach",
      ],
    },
    {
      query: "sports performance training",
      location: "Coconut Creek, FL",
      aptRank: 4,
      leaders: [
        "D1 Training Coral Springs",
        "Township Athletic Club",
        "Empower Fit by Carolina",
      ],
    },
  ],
  aptListing: {
    title: "APT – Athletes Performance Training",
    rating: 4.8,
    reviews: 62,
    address: "4801 Johnson Rd #2, Coconut Creek, FL 33073",
    category: "Soccer practice",
    note: "Google lists Suite 2. Homepage footer still says Suite 1. Same NAP leak.",
  },
};

export const competitors = [
  {
    name: "Soccer 5 Coral Springs - Coconut Creek",
    url: "https://soccer5usa.com/coconut-creek/",
    rating: 4.9,
    reviews: 163,
    monthlyBranded: 1600,
    address: "3600 W Sample Rd, Coconut Creek, FL 33073",
    note: "The named front door in this zip. Indoor 5v5 + academy + camps. 2.6× APT’s review count.",
  },
  {
    name: "D1 Training Coral Springs",
    url: "https://www.d1training.com/coral-springs/",
    rating: 5.0,
    reviews: 37,
    monthlyBranded: null,
    address: "3450 NW 62nd Ave, Margate, FL 33063",
    note: "#1 for “speed and agility training” and “sports performance training.” Franchise gym. Owns the performance pack.",
  },
  {
    name: "My Speed Trainer",
    url: "https://www.myspeedtrainer.com/",
    rating: 5.0,
    reviews: 83,
    monthlyBranded: null,
    address: "6855 Lyons Technology Cir #16, Coconut Creek, FL 33073",
    note: "Same industrial park as APT. #2 for speed and agility. Already took the word “speed.”",
  },
  {
    name: "South Florida Speed School",
    url: "https://southfloridaspeedschool.com/",
    rating: 5.0,
    reviews: 21,
    monthlyBranded: null,
    address: "7600 Lyons Rd, Coconut Creek, FL 33073",
    note: "#3 for speed and agility, also in Coconut Creek. Another speed gym on the same corridor.",
  },
  {
    name: "Raptors Soccer Academy North Broward",
    url: "https://www.raptorssocceracademynb.com/",
    rating: 4.7,
    reviews: 47,
    monthlyBranded: 320,
    address: "5281 Coconut Creek Pkwy, Margate, FL 33063",
    note: "#1 local pack for “youth soccer training” and “soccer academy.”",
  },
  {
    name: "Coral Springs Soccer and Futsal Academy",
    url: "https://coralspringssoccer.com/",
    rating: 4.6,
    reviews: 73,
    monthlyBranded: 170,
    address: "2251 Riverside Dr, Coral Springs, FL 33065",
    note: "Owns Coral Springs academy + camp intent. 90 more monthly searches for the futsal name.",
  },
  {
    name: "Brazil Soccer Academy",
    url: "https://brazilsocceracademy.com/",
    rating: 4.6,
    reviews: 106,
    monthlyBranded: null,
    address: "Tradewinds Park, 3600 W Sample Rd, Coconut Creek, FL 33073",
    note: "#2 for youth soccer training. Same park as Soccer 5. Published Coconut Creek + Boca schedule.",
  },
  {
    name: "Inter Miami CF Academy",
    url: "https://www.intermiamicf.com/",
    rating: 4.5,
    reviews: 825,
    monthlyBranded: 1300,
    address: "1350 NW 55th St, Fort Lauderdale, FL 33309",
    note: "The pathway brand. Parents who want “make it” type this, not a gym.",
  },
  {
    name: "D1 Training Deerfield Beach",
    url: "https://www.d1training.com/deerfield-beach/",
    rating: 4.9,
    reviews: 211,
    monthlyBranded: null,
    address: "1401 Green Rd, Pompano Beach, FL 33064",
    note: "211 reviews. The performance franchise already has a second door south of APT.",
  },
  {
    name: "Pro Football Academy USA",
    url: "https://profootballacademy.com/us/locations/coconut-creek/",
    rating: 3.0,
    reviews: 2,
    monthlyBranded: null,
    address: "3600 W Sample Rd, Coconut Creek, FL 33073",
    note: "Same Tradewinds address as Soccer 5. Clear taster offer. Weak reviews.",
  },
];

export const positioning = {
  wordToOwn: "Speed",
  categoryName: "Soccer Speed Gym",
  enemy:
    "Club soccer without a speed engine — the after-practice gap where kids play more and still get outrun.",
  mic: "Parkland / Coral Springs / Coconut Creek parent of a U10–U16 club player who already pays for a team.",
  promisedLand:
    "The kid who starts. The kid who gets seen. Measured speed, not another jersey.",
  bigDomino:
    "If they believe club soccer is not a speed program — and APT is the only soccer-specific speed gym in the 33073 corridor — every other objection dies.",
  aptHero: {
    headline: "Club soccer does not make them faster.",
    subhead:
      "After practice. Measured. The gym for kids who already have a team and still get outrun.",
  },
};
