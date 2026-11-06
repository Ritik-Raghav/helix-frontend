import { ROUTES } from '@/config/routes'
import { ONBOARDING_STEPS } from '@/features/onboarding/config/steps'
import type { OnboardingState } from './types'

/**
 * Where a signed-in guest belongs: the dashboard once registration is complete,
 * otherwise the first unfinished onboarding step (PRD R-NAV-2, R-NAV-3).
 */
export function landingPathFor(onboarding: OnboardingState): string {
  if (onboarding.currentStep === 'complete') return ROUTES.dashboard
  return ONBOARDING_STEPS.find((step) => step.id === onboarding.currentStep)?.path ?? ROUTES.onboarding.route
}
