// The Service Ghost location under GrowthOS. The older Virtual AgentOS location
// has a separate sales token used by unrelated workflows.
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
