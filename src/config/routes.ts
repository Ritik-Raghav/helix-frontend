export const ROUTES = {
  root: '/',
  signIn: '/sign-in',
  forgotPassword: '/forgot-password',
  dashboard: '/dashboard',
  schedule: '/schedule',
  scheduleItem: '/schedule/:appointmentId',
  results: '/results',
  report: '/results/:reportId',
  programmes: '/programmes',
  programme: '/programmes/:slug',
  plan: '/programmes/plan',
  orders: '/orders',
  bloodTestTracking: '/orders/blood-test/:orderId',
  ringTracking: '/orders/ring/:orderId',
  consultations: '/consultations',
  consultation: '/consultations/:consultationId',
  consultationBook: '/consultations/book/:programme',
  consultationReschedule: '/consultations/:consultationId/reschedule',
  consultationVisit: '/consultations/:consultationId/visit',
  ring: '/ring',
  ringMetric: '/ring/:metric',
  messages: '/messages',
  /** One page for the list, a conversation (`:threadId`) and the Notifications tab (`/messages/notifications`). */
  messageThread: '/messages/:threadId?',
  notifications: '/messages/notifications',
  profile: '/profile',
  privacy: '/privacy',
  terms: '/terms',
  /** Where PayPal sends the phone's browser after an app payment (approved or cancelled). */
  paymentReturn: '/payment-return',
  support: '/support',

  onboarding: {
    root: '/onboarding',
    account: '/onboarding/account',
    route: '/onboarding/route',
    consent: '/onboarding/consent',
    assessment: '/onboarding/assessment',
    assessmentReview: '/onboarding/assessment/review',
    assessmentSubmitted: '/onboarding/assessment/submitted',
    diagnostics: '/onboarding/diagnostics',
    diagnosticsBloodTest: '/onboarding/diagnostics/blood-test',
    diagnosticsRing: '/onboarding/diagnostics/ring',
    diagnosticsSummary: '/onboarding/diagnostics/summary',
    payment: '/onboarding/payment',
  },
} as const

/** G16: tracking page for one blood test order. */
export const bloodTestTrackingPath = (orderId: string) => `/orders/blood-test/${encodeURIComponent(orderId)}`

/** G23: one report in the viewer. */
export const reportPath = (reportId: string) => `/results/${encodeURIComponent(reportId)}`

/** G28: one consultation. */
export const consultationPath = (consultationId: string) => `/consultations/${encodeURIComponent(consultationId)}`

/** Choose a time for a new consultation in one programme. */
export const consultationBookPath = (
  programme: 'cellular-advantage' | 'sacred-vitality',
  /** Preselect who to see: a practitioner's id, or "another" for anyone but last time's. */
  practitioner?: string,
) => `/consultations/book/${programme}${practitioner ? `?practitioner=${encodeURIComponent(practitioner)}` : ''}`

/** Choose a new time for an existing consultation. */
export const consultationReschedulePath = (consultationId: string) =>
  `/consultations/${encodeURIComponent(consultationId)}/reschedule`

/** G28 video visit: device check, waiting room and call. */
export const consultationVisitPath = (consultationId: string) => `/consultations/${encodeURIComponent(consultationId)}/visit`

/** G38: one appointment, activity or reminder. */
export const scheduleItemPath = (appointmentId: string) => `/schedule/${encodeURIComponent(appointmentId)}`

/** G19: ring order and delivery tracking. */
export const ringTrackingPath = (orderId: string) => `/orders/ring/${encodeURIComponent(orderId)}`

/** G31 / G32: one programme. */
export const programmePath = (slug: 'cellular-advantage' | 'sacred-vitality') => `/programmes/${slug}`

/** G21 metric detail, e.g. /ring/resting-heart-rate */
export const ringMetricPath = (metric: string) => `/ring/${metric.toLowerCase().replace(/_/g, '-')}`

/** A new secure message to `topic` (e.g. "GENERAL" for the Concierge Desk), optionally with a subject. */
export const composeMessage = (topic: string, subject?: string) =>
  `/messages?${new URLSearchParams({ compose: topic, ...(subject ? { subject } : {}) })}`
