import type { Metadata } from 'next'
import Script from 'next/script'

const TITLE = 'Service Ghost has been acquired by CompanyArc'
const DESCRIPTION =
  'Service Ghost has been acquired by CompanyArc. Submit a request below or visit CompanyArc to read our story.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: {
    canonical: 'https://serviceghost.ai/',
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://serviceghost.ai/',
    siteName: 'Service Ghost',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
}

export default function AcquisitionHomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16 sm:py-24">
      <p className="font-[family-name:var(--font-geist-sans)] text-sm font-medium tracking-wide text-neutral-500">
        Service Ghost
      </p>

      <h1 className="mt-4 font-[family-name:var(--font-instrument-serif)] text-4xl leading-tight text-neutral-900 sm:text-5xl">
        Service Ghost has been acquired by CompanyArc.
      </h1>

      <p className="mt-6 font-[family-name:var(--font-geist-sans)] text-lg leading-relaxed text-neutral-700">
        Service Ghost is now part of CompanyArc. We help businesses get seen in AI
        search.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a
          href="https://www.companyarc.com/service-ghost"
          className="inline-flex items-center justify-center rounded-md bg-neutral-900 px-5 py-3 font-[family-name:var(--font-geist-sans)] text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          Read our story on CompanyArc
        </a>
        <a
          href="https://www.companyarc.com/"
          className="inline-flex items-center justify-center px-2 py-3 font-[family-name:var(--font-geist-sans)] text-sm font-medium text-neutral-700 underline-offset-4 hover:underline"
        >
          Visit CompanyArc
        </a>
      </div>

      <section className="mt-14 border-t border-neutral-200 pt-10" aria-labelledby="request-heading">
        <h2
          id="request-heading"
          className="font-[family-name:var(--font-geist-sans)] text-xl font-medium text-neutral-900"
        >
          Submit a request
        </h2>
        <p className="mt-2 font-[family-name:var(--font-geist-sans)] text-sm leading-relaxed text-neutral-600">
          Prefer email? Write{' '}
          <a
            href="mailto:team@companyarc.com"
            className="underline underline-offset-2 hover:text-neutral-900"
          >
            team@companyarc.com
          </a>
          , or open the{' '}
          <a
            href="https://go.companyarc.com/start/q/campaign-request?team=companyarc"
            className="underline underline-offset-2 hover:text-neutral-900"
          >
            request form
          </a>{' '}
          directly.
        </p>

        <div className="mt-6 min-h-[12rem]">
          <Script
            src="https://go.companyarc.com/embed.js"
            data-team="companyarc"
            strategy="afterInteractive"
          />
          <div data-talk-form="campaign-request" />
        </div>
      </section>
    </main>
  )
}
