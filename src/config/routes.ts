export const ROUTES = {
  root: '/',
  signIn: '/sign-in',
  forgotPassword: '/forgot-password',
  dashboard: '/dashboard',
  schedule: '/schedule',
  results: '/results',
  report: '/results/:reportId',
  programmes: '/programmes',
  orders: '/orders',
  bloodTestTracking: '/orders/blood-test/:orderId',
  consultations: '/consultations',
  ring: '/ring',
  messages: '/messages',
  profile: '/profile',
  privacy: '/privacy',
  terms: '/terms',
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
