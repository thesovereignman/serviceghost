import type { Prospect } from '@/db/schema'
import { scorePresence } from './score'

export function scoreProspectPresence(prospect: Prospect) {
  return scorePresence({
    rating: prospect.rating != null ? Number(prospect.rating) : null,
    reviewCount: prospect.reviewCount,
    hasWebsite: prospect.hasWebsite ?? false,
    pagespeedMobile: prospect.pagespeedMobile,
    sslValid: prospect.sslValid,
    yearsOnMap: prospect.yearsOnMap,
  })
}
