import { notFound } from 'next/navigation'
import { z } from 'zod'
import {
  getTenantBySlug,
  getPublishedSections,
} from '@/lib/tenants/resolve'
import type { LandingPageSection } from '@/db/schema'

/**
 * Tenant landing page — `bowen.serviceghost.dev` rewrites here as
 * /t/bowen (see proxy.ts). Renders the tenant's published landing page
 * sections from the database; nothing is hardcoded per customer.
 *
 * Unknown slug or reportVisibility='hidden' → 404. Section content is
 * validated per kind; malformed rows are skipped, never crash the page.
 */

export const dynamic = 'force-dynamic'

const heroSchema = z.object({
  eyebrow: z.string().optional(),
  title: z.string(),
  subtitle: z.string().optional(),
})

const snapshotSchema = z.object({
  title: z.string(),
  items: z.array(z.object({ label: z.string(), value: z.string() })),
})

const listSchema = z.object({
  title: z.string(),
  items: z.array(z.string()),
})

const ctaSchema = z.object({
  title: z.string(),
  body: z.string().optional(),
  buttonLabel: z.string(),
  buttonHref: z.string(),
})

function Section({ section }: { section: LandingPageSection }) {
  switch (section.kind) {
    case 'hero': {
      const parsed = heroSchema.safeParse(section.content)
      if (!parsed.success) return null
      const { eyebrow, title, subtitle } = parsed.data
      return (
        <header className="py-20 text-center">
          {eyebrow && (
            <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3">
              {eyebrow}
            </p>
          )}
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">{title}</h1>
          {subtitle && (
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </header>
      )
    }
    case 'snapshot': {
      const parsed = snapshotSchema.safeParse(section.content)
      if (!parsed.success) return null
      return (
        <section className="py-10">
          <h2 className="text-2xl font-semibold mb-6">{parsed.data.title}</h2>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {parsed.data.items.map((item) => (
              <div key={item.label} className="rounded-lg border p-4">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="mt-1 text-lg font-medium capitalize">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )
    }
    case 'recommendations': {
      const parsed = listSchema.safeParse(section.content)
      if (!parsed.success) return null
      return (
        <section className="py-10">
          <h2 className="text-2xl font-semibold mb-6">{parsed.data.title}</h2>
          <ol className="space-y-3">
            {parsed.data.items.map((item, i) => (
              <li key={i} className="flex gap-3 rounded-lg border p-4">
                <span className="text-sm font-mono text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>
      )
    }
    case 'cta': {
      const parsed = ctaSchema.safeParse(section.content)
      if (!parsed.success) return null
      const { title, body, buttonLabel, buttonHref } = parsed.data
      // Stored hrefs are main-site paths; on a tenant subdomain a relative
      // link would resolve against the subdomain, so absolutize them.
      const href = buttonHref.startsWith('/')
        ? `${process.env.NEXT_PUBLIC_APP_URL ?? ''}${buttonHref}`
        : buttonHref
      return (
        <section className="py-16 text-center">
          <h2 className="text-3xl font-semibold">{title}</h2>
          {body && (
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">{body}</p>
          )}
          <a
            href={href}
            className="mt-6 inline-flex items-center rounded-md bg-foreground px-6 py-3 text-sm font-medium text-background hover:opacity-90 transition-opacity"
          >
            {buttonLabel}
          </a>
        </section>
      )
    }
    default:
      return null
  }
}

export default async function TenantPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  if (!tenant || tenant.reportVisibility === 'hidden' || tenant.status === 'archived') {
    notFound()
  }

  const sections = await getPublishedSections(tenant.id)

  return (
    <div className="min-h-screen">
      <main className="container mx-auto max-w-4xl px-4">
        {sections.length > 0 ? (
          sections.map((section) => <Section key={section.id} section={section} />)
        ) : (
          // Tenant exists but no published page yet — minimal shell so a
          // shared link is never a broken page.
          <header className="py-24 text-center">
            <h1 className="text-4xl font-semibold tracking-tight">{tenant.name}</h1>
            <p className="mt-4 text-muted-foreground">
              Your Service Ghost hub is being prepared. Check back shortly.
            </p>
          </header>
        )}
        <footer className="py-10 text-center text-xs text-muted-foreground border-t">
          Prepared by Service Ghost
        </footer>
      </main>
    </div>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const tenant = await getTenantBySlug(slug)
  if (!tenant) return { title: 'Not found' }
  return {
    title: `${tenant.name} — Service Ghost`,
    robots: { index: false, follow: false },
  }
}
