import { ROUTES } from '@/config/routes'

/**
 * The six onboarding steps, in order. This is the single source of truth for
 * the stepper on every onboarding screen (G03–G11).
 */
export const ONBOARDING_STEPS = [
  { id: 'account', label: 'Account', path: ROUTES.onboarding.account },
  { id: 'route', label: 'Route', path: ROUTES.onboarding.route },
  { id: 'consent', label: 'Consent', path: ROUTES.onboarding.consent },
  { id: 'assessment', label: 'Assessment', path: ROUTES.onboarding.assessment },
  { id: 'diagnostics', label: 'Diagnostics', path: ROUTES.onboarding.diagnostics },
  { id: 'payment', label: 'Payment', path: ROUTES.onboarding.payment },
] as const

export type OnboardingStepId = (typeof ONBOARDING_STEPS)[number]['id']

export function getStepIndex(id: OnboardingStepId): number {
  return ONBOARDING_STEPS.findIndex((step) => step.id === id)
}

export function getNextStep(id: OnboardingStepId) {
  return ONBOARDING_STEPS[getStepIndex(id) + 1]
}
