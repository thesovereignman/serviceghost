import type { Metadata } from 'next'
import { AcquisitionLanding } from '@/components/acquisition/AcquisitionLanding'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  acquisitionOrganizationSchema,
  acquisitionWebPageSchema,
  graphSchema,
} from '@/lib/seo/jsonld'

const TITLE = 'Service Ghost has been acquired by CompanyArc'
const DESCRIPTION =
  'Service Ghost has been acquired by CompanyArc. Submit a request below or visit CompanyArc to read our story.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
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

const acquisitionJsonLd = graphSchema(
  acquisitionOrganizationSchema(),
  acquisitionWebPageSchema()
)

export default function AcquisitionHomePage() {
  return (
    <>
      <link rel="canonical" href="https://serviceghost.ai/" />
      <JsonLd data={acquisitionJsonLd} />
      <AcquisitionLanding />
    </>
  )
}
