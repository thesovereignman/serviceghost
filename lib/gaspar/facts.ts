/**
 * Client-safe Gaspar facts (URLs, disclosure copy).
 * The LLM system prompt lives in services/gaspar-voice/agent.json and is
 * never shipped to the browser.
 */

export const GASPAR_NAME = 'Gaspar'

export const GASPAR_DISCLOSURE =
  "Hey, I'm Gaspar, Service Ghost's AI assistant. Yep, I'm a computer, not a person."

export const GASPAR_RECORDING_LINE =
  'Calls may be recorded and transcribed. Microphone access is used only for this conversation.'

export const SCORECARD_PATH = '/assessment'
export const BOOK_PATH = '/book'
export const PRIVACY_PATH = '/privacy'

export const GASPAR_POSTHOG_EVENTS = {
  widgetOpen: 'gaspar_widget_open',
  callStart: 'gaspar_call_start',
  callEnd: 'gaspar_call_end',
  leadCaptured: 'gaspar_lead_captured',
  bookingClicked: 'gaspar_booking_clicked',
  scorecardClicked: 'gaspar_scorecard_clicked',
} as const
