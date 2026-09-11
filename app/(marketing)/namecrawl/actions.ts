'use server'

import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { NAMECRAWL } from '@/lib/commerce/namecrawl'
import { notifyNewLead } from '@/lib/leads/notify'

const categoryValues = NAMECRAWL.categories.map((c) => c.value) as [
  string,
  ...string[],
]

const auditSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120).trim(),
  email: z.string().email("That email doesn't look complete.").max(200).trim(),
  category: z.enum(categoryValues),
  website: z
    .string()
    .max(400)
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined))
    .refine((v) => !v || /^https?:\/\//i.test(v) || /^[\w.-]+\.[a-z]{2,}/i.test(v), {
      message: 'Add a site like yourname.com',
    }),
})

export type NamecrawlAuditState =
  | { status: 'success' }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitNamecrawlAudit(
  _prev: NamecrawlAuditState,
  formData: FormData
): Promise<NamecrawlAuditState> {
  if (formData.get('company_website')) {
    return { status: 'success' }
  }

  const parsed = auditSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    category: formData.get('category'),
    website: (formData.get('website') as string) || undefined,
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'Check the fields and try again.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { name, email, category, website } = parsed.data
  const categoryLabel =
    NAMECRAWL.categories.find((c) => c.value === category)?.label ?? category
  const websiteUrl = website
    ? website.startsWith('http')
      ? website
      : `https://${website}`
    : null

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        websiteUrl,
        businessType: categoryLabel,
        notes: `AI Visibility Audit · ${categoryLabel}${websiteUrl ? ` · ${websiteUrl}` : ''}`,
        source: 'namecrawl-audit',
      })
      .returning()

    if (lead) await notifyNewLead(lead)
  } catch (err) {
    console.error('[namecrawl-audit] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end. Please try again in a minute.',
    }
  }

  return { status: 'success' }
}
