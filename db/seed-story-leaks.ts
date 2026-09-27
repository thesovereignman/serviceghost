/**
 * Seed story-only leak copy for the three live prospects
 * Run: npx tsx db/seed-story-leaks.ts
 */

import { db } from './index'
import { prospectScorecards } from './schema'
import { eq } from 'drizzle-orm'

const STORY_DATA = {
  // American Pipelining Solutions — 50ff724e-7be5-4f4a-91ce-9a272bc75b10
  '50ff724e-7be5-4f4a-91ce-9a272bc75b10': {
    primaryLeak: 'After 4pm ET, Talk to Expert becomes a voicemail — dealers buy from whoever answers the field call.',
    fixOnCall: 'Make after-hours Talk to Expert real — catch the miss, qualify the dealer, book the expert — so the promise matches the door.',
    storyLeak1Title: 'After 4pm, dealer expert calls go dark',
    storyLeak1Observation: 'Hours stop at 4pm ET. The site still says day-or-night support. When a contractor calls about a liner at 7pm, they get voicemail or hope Chris is answering on his day off.',
    storyLeak1JobCost: 'One missed after-hours expert call can be a five-figure trailer + training package — and that dealer calls Perma-Liner or Pipe Lining Supply instead.',
    storyLeak1Door: 'Ghost',
    storyLeak2Title: '"Talk to Expert" waits up to 24 hours',
    storyLeak2Observation: 'Every product page pushes a contact form with a next-day reply promise. No same-hour text, chat, or calendar for a dealer who wants a quote today.',
    storyLeak2JobCost: 'Warm product traffic (Raptor, Versa-Patch, UV) cools overnight while a competitor with live capture takes the seat.',
    storyLeak2Door: 'Site',
    storyLeak3Title: 'The promise says night; the door says 8–4',
    storyLeak3Observation: 'After-sales markets "day or night." The footer posts Mon–Fri 8am–4pm. Phone, form, sales@, and "your rep" split with no single after-hours owner.',
    storyLeak3JobCost: "Trust breaks. The next truck doesn't come back just because last year's review was five stars.",
    storyLeak3Door: 'Both',
  },

  // Mission Plumbing LLC — 2c54f035-5eb5-4a9d-9a4b-1945175e1bfc
  '2c54f035-5eb5-4a9d-9a4b-1945175e1bfc': {
    primaryLeak: "Phone and Housecall Pro work — but overnight emergencies and Google's eastside pack still go to 317 Plumber / Mr. Plumber.",
    fixOnCall: 'Clean the front door (site trust + overnight catch) so eastside demand that already wants a plumber lands with Mission.',
    storyLeak1Title: 'Phones hit a warning before they hit Call',
    storyLeak1Observation: 'On mobile, the site can show a security warning before "Click to Call" or Housecall Pro. Tripled headlines add a DIY smell on top.',
    storyLeak1JobCost: 'Emergency shoppers bounce to the next Maps listing. That water heater or sewer job never reaches (317) 426-1090.',
    storyLeak1Door: 'Site',
    storyLeak2Title: '10pm–8am has no text-back',
    storyLeak2Observation: 'Hours run late, but overnight backups and burst pipes have no missed-call text and no triage. Housecall Pro helps planners, not flooded basements at 1am.',
    storyLeak2JobCost: 'One overnight miss ($800–$4k ticket) pays for months of coverage — and those calls already go to 24/7 brands.',
    storyLeak2Door: 'Ghost',
    storyLeak3Title: "Eastside Google pack isn't yours yet",
    storyLeak3Observation: 'Strong area pages exist, but public eastside plumber results still surface Justin Dorsey, 317 Plumber, Hamm & Sons, Mr. Plumber. Address and review proof are split across directories.',
    storyLeak3JobCost: "Content without pack calls. High-intent \"plumber near me\" traffic feeds someone else's truck.",
    storyLeak3Door: 'Both',
  },

  // YourOwnBPO — 3dd7530b-e3b2-413f-9fd5-9505a1a8baf0
  '3dd7530b-e3b2-413f-9fd5-9505a1a8baf0': {
    primaryLeak: 'The founder-seat page takes ~26 seconds to show — ₱80k buyers bounce before Claim.',
    fixOnCall: "One fast Claim path and after-hours catch so founder intent doesn't die between clicks.",
    storyLeak1Title: 'The seat page is too heavy to claim',
    storyLeak1Observation: 'On phone data the lander can take about half a minute to paint. Multi-megabyte images and video block the Claim button.',
    storyLeak1JobCost: 'Paid TikTok/live traffic pays for bounce. October 1-of-1 seats at ₱80,000 die before checkout.',
    storyLeak1Door: 'Site',
    storyLeak2Title: 'Night hesitations have no catch',
    storyLeak2Observation: 'No phone, no chat, no hours. When a founder stalls on the payment link after 11pm, nothing texts back.',
    storyLeak2JobCost: 'Abandoned ₱80–200k checkouts go cold while Benjamin is offline.',
    storyLeak2Door: 'Ghost',
    storyLeak3Title: 'Three doors, two domains',
    storyLeak3Observation: 'Pay link, Google Form, and mailto live on different paths; cebuva.com retells the same offer. No single inbox.',
    storyLeak3JobCost: 'Seats and talent applications fall through the cracks between systems.',
    storyLeak3Door: 'Both',
  },

  // Immaculate Finish LLC — f088ee99-a2f7-4a16-b579-a68c791d4d5b
  'f088ee99-a2f7-4a16-b579-a68c791d4d5b': {
    primaryLeak: "After 5pm, the emergency promise becomes a cell or voicemail — kitchens that need you tonight call whoever answers.",
    fixOnCall: "Make after-hours emergency real — catch the miss, qualify the kitchen, book the clean — so Arkansas's IKECA shop that already owns the reviews also owns the night.",
    storyLeak1Title: 'After 5pm, emergency hood calls go to hope',
    storyLeak1Observation: 'The office runs 8 to 5 in Conway. Weekends show Closed. The site still says you are available anytime for emergencies. When a kitchen fails an inspection at 6:40 or a grease fan locks up Saturday night, that call hits a cell — or voicemail.',
    storyLeak1JobCost: 'One missed after-hours emergency or failed-inspection clean is a multi-hundred to multi-thousand dollar ticket — and the recurring contract that follows. Hood Heros in your market already claims 24/7 by text.',
    storyLeak1Door: 'Ghost',
    storyLeak2Title: 'The quote door is "email us," not same-hour capture',
    storyLeak2Observation: 'The big button says Get A Quote. Email Us Today. Managers land on a contact form or Gmail with a soft "as soon as we can" promise. No text-back, chat, or calendar for a same-day NFPA frequency quote.',
    storyLeak2JobCost: 'Warm GMs comparing IKECA vs franchise quotes cool overnight. One lost quarterly hood account pays for months of coverage.',
    storyLeak2Door: 'Site',
    storyLeak3Title: 'Statewide claim, thin city doors — Central AR pack is crowded',
    storyLeak3Observation: 'You list the whole state on one Areas page. Public Conway hood-cleaning results also show HOODZ, Hood Heros, and State Systems. Reviews are excellent; the city doors are thin.',
    storyLeak3JobCost: "High-intent \"hood cleaning near me\" traffic still feeds whoever answers first. Content without pack capture is brochure, not jobs.",
    storyLeak3Door: 'Both',
  },
}

async function seedStoryLeaks() {
  console.log('🌱 Seeding story-only leak copy for 4 live prospects...')

  for (const [prospectId, data] of Object.entries(STORY_DATA)) {
    try {
      await db
        .update(prospectScorecards)
        .set({
          primaryLeak: data.primaryLeak,
          fixOnCall: data.fixOnCall,
          storyLeak1Title: data.storyLeak1Title,
          storyLeak1Observation: data.storyLeak1Observation,
          storyLeak1JobCost: data.storyLeak1JobCost,
          storyLeak1Door: data.storyLeak1Door,
          storyLeak2Title: data.storyLeak2Title,
          storyLeak2Observation: data.storyLeak2Observation,
          storyLeak2JobCost: data.storyLeak2JobCost,
          storyLeak2Door: data.storyLeak2Door,
          storyLeak3Title: data.storyLeak3Title,
          storyLeak3Observation: data.storyLeak3Observation,
          storyLeak3JobCost: data.storyLeak3JobCost,
          storyLeak3Door: data.storyLeak3Door,
          updatedAt: new Date(),
        })
        .where(eq(prospectScorecards.prospectId, prospectId))

      console.log(`✅ Updated prospect ${prospectId.slice(0, 8)}...`)
    } catch (error) {
      console.error(`❌ Failed to update prospect ${prospectId}:`, error)
    }
  }

  console.log('✨ Story-only seed complete!')
  process.exit(0)
}

seedStoryLeaks().catch(console.error)
