import { db } from '@/db'
import { landingPages, landingPageSections, type Tenant } from '@/db/schema'

/**
 * Starter landing page for a freshly provisioned tenant.
 *
 * Sections are plain JSON content blocks rendered by app/t/[slug].
 * Ops can edit/replace these rows later (Phase 2 admin) without a deploy.
 */
export async function createStarterLandingPage(tenant: Tenant): Promise<void> {
  const [page] = await db
    .insert(landingPages)
    .values({
      tenantId: tenant.id,
      version: 1,
      status: 'published',
      publishedAt: new Date(),
    })
    .returning({ id: landingPages.id })

  await db.insert(landingPageSections).values([
    {
      landingPageId: page.id,
      kind: 'hero',
      position: 0,
      content: {
        eyebrow: 'Prepared for',
        title: tenant.name,
        subtitle:
          'Your private Service Ghost hub — live account snapshot, what we found, and what we recommend doing next.',
      },
    },
    {
      landingPageId: page.id,
      kind: 'snapshot',
      position: 1,
      content: {
        title: 'Where your account stands',
        items: [
          { label: 'Status', value: tenant.status },
          { label: 'Onboarded', value: tenant.createdAt.toISOString().slice(0, 10) },
        ],
      },
    },
    {
      landingPageId: page.id,
      kind: 'recommendations',
      position: 2,
      content: {
        title: 'Recommended next steps',
        items: [
          'Review your web presence report below.',
          'Book a 15-minute walkthrough call.',
        ],
      },
    },
    {
      landingPageId: page.id,
      kind: 'cta',
      position: 3,
      content: {
        title: 'Ready when you are',
        body: 'Reply to the email that sent you here, or book a call — we move within 24 hours.',
        buttonLabel: 'Get in touch',
        buttonHref: '/contact',
      },
    },
  ])
}
