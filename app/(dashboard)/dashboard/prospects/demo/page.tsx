import { ProspectDetail } from '@/components/prospects/ProspectDetail'
import { demoProspect, demoScorecard } from '@/lib/seed/scorecard-demo'
import type { Prospect, AiOutput, ProspectScorecard } from '@/db/schema'
import { OFFER } from '@/lib/commerce/offer'

export const metadata = {
  title: 'Demo Prospect — Service Ghost',
  robots: { index: false, follow: false },
}

export default function DemoProspectPage() {
  const prospect = {
    ...demoProspect,
    createdAt: new Date(),
  } as Prospect

  const scorecard = {
    id: demoProspect.id!,
    ...demoScorecard,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ProspectScorecard

  const output = {
    id: demoProspect.id!,
    prospectId: demoProspect.id!,
    createdAt: new Date(),
    model: 'claude-sonnet-4.0',
    coldSubject: 'Your Tampa roof is leaking jobs — not water',
    coldMessage:
      `Richard — Your work is solid (4.6 / 47 reviews). But your site takes 12 seconds to load on a phone, and after-hours calls vanish. Homeowners calling at 8pm book your competitors instead. Free ${OFFER.scorecard.publicName} at the link — shows exactly where the jobs are going.`,
    followUp1:
      'Richard — Arry\'s Roofing has 847 reviews in Tampa. You have 47. They\'re not doing better roof work. They\'re catching the leads you\'re missing. Want to see the 3 leaks?',
    followUp2:
      'Richard — Your site scored 42 on mobile speed. Industry pass is 90+. That\'s not a tech problem. It\'s a revenue problem. Homeowners bounce before they see your "Free Estimate" button.',
    diagnosis:
      'Strong local reputation (4.6 stars, 8 years). Site and phone handoff are bleeding leads. After-hours inquiries lost. Competitor review volume 6–18x higher.',
    siteBrief:
      'WordPress site, Contact Form 7 to Gmail, no booking path, no automated follow-up, 12.8s LCP, no social proof above fold. Site exists but is not working.',
    userEdits: null,
  } as AiOutput

  return <ProspectDetail prospect={prospect} output={output} scorecard={scorecard} />
}
