// The Service Ghost location under GrowthOS. The older Virtual AgentOS location
// has a separate sales token used by unrelated workflows.
export const GROWTHOS_COMPANY = 'mI1lME0ZasvvMFrB0S2H'
export const GROWTHOS_LOCATION = 'DTafylVf1SnoEKcB82ZB'
export const GROWTHOS_CALENDAR = 'aEIKtWO9w0fY8BzcAsZT'
export const GROWTHOS_WIDGET_URL = 'https://api.leadconnectorhq.com/widget/booking/' + GROWTHOS_CALENDAR

export const GROWTHOS_CALENDARS: Readonly<Record<string, string>> = Object.freeze({
  [GROWTHOS_CALENDAR]: 'Audit Call',
  vdq0RZxVwmv08PhDhyXk: 'Service Ghost Appointments',
})
export function isGrowthOsCalendar(id: string): boolean {
  return Object.hasOwn(GROWTHOS_CALENDARS, id)
}

export const BOOKING_EMBED_PATH = '/api/campaign-tracking/booking-embed'
const FORMER_WIDGET = 'https://api.leadconnectorhq.com/widget/booking/eoNaOAb4piFQtpRhoXsi'

/** Existing unlocked reports can contain an older, stored copy of the calendar. */
export function updateReportBookingLinks(html: string) {
  return html
    .replaceAll('src="' + FORMER_WIDGET + '?embed=true"', 'src="' + BOOKING_EMBED_PATH + '"')
    .replaceAll('src="' + FORMER_WIDGET + '"', 'src="' + BOOKING_EMBED_PATH + '"')
    .replaceAll('href="' + FORMER_WIDGET + '"', 'href="https://serviceghost.ai/book"')
}

export function widgetWithContext(
  base: URL,
  context: { reference: string; source: string; medium: string | null; campaign: string | null },
) {
  base.searchParams.set('utm_content', context.reference)
  base.searchParams.set('utm_source', context.source)
  if (context.medium) base.searchParams.set('utm_medium', context.medium)
  if (context.campaign) base.searchParams.set('utm_campaign', context.campaign)
  return base.toString()
}
