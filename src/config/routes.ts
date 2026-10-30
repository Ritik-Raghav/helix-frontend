export const ROUTES = {
  root: '/',
  signIn: '/sign-in',
  forgotPassword: '/forgot-password',
  dashboard: '/dashboard',
  privacy: '/privacy',
  terms: '/terms',
  support: '/support',

  onboarding: {
    root: '/onboarding',
    account: '/onboarding/account',
    route: '/onboarding/route',
    consent: '/onboarding/consent',
    assessment: '/onboarding/assessment',
    diagnostics: '/onboarding/diagnostics',
    payment: '/onboarding/payment',
  },
} as const
