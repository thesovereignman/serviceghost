import 'server-only'

export type GrowPreviewPublication = Readonly<{
  businessHost: string
  teaserId: string
  title: string
  score: number
  artifactSha256: string
  // A dedicated Payment Link individually approved for this teaser in its publication PR.
  approvedCheckoutUrl?: string
}>

// Add a receipt in the reviewed PR that publishes the completed hand-built teaser.
// Keys are Grow job UUIDs. Neither owner addresses nor full-report keys belong here.
export const GROW_PREVIEW_PUBLICATIONS: Readonly<Record<string, GrowPreviewPublication>> = {}
