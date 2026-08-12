import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HandoutShell } from '@/components/team/handout-shell'
import { getHandout, HANDOUT_SLUGS } from '@/lib/team/handouts'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return HANDOUT_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const handout = getHandout(slug)
  if (!handout) return { title: 'Handout', robots: { index: false, follow: false } }
  return {
    title: handout.title,
    description: handout.summary,
    robots: { index: false, follow: false },
  }
}

export default async function TeamHandoutPage({ params }: Props) {
  const { slug } = await params
  const handout = getHandout(slug)
  if (!handout) notFound()
  return <HandoutShell handout={handout} />
}
