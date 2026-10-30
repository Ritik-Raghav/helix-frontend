import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LegalFooter } from '@/components/layout/LegalFooter'
import { ONBOARDING_STEPS } from '../config/steps'
import { OnboardingProgressProvider } from '../progress/OnboardingProgressProvider'
import { useOnboardingProgress } from '../progress/useOnboardingProgress'
import { OnboardingHeader } from './OnboardingHeader'
import styles from './OnboardingLayout.module.css'

function OnboardingFrame() {
  const { pathname } = useLocation()
  const { completed, session } = useOnboardingProgress()
  const currentStep = ONBOARDING_STEPS.find((step) => pathname.startsWith(step.path)) ?? ONBOARDING_STEPS[0]

  // Signed-out visitors can only create an account; signed-in guests skip it.
  if (session === 'signed-out' && currentStep.id !== 'account') {
    return <Navigate to={ONBOARDING_STEPS[0].path} replace />
  }
  if (session === 'signed-in' && currentStep.id === 'account') {
    const resume = ONBOARDING_STEPS.find((step) => !completed.has(step.id)) ?? ONBOARDING_STEPS[1]
    return <Navigate to={resume.path} replace />
  }

  return (
    <div className={styles.layout}>
      <OnboardingHeader currentStepId={currentStep.id} hasAccount={completed.has('account')} />
      <main className={styles.main}>
        <Outlet />
      </main>
      <div className={styles.footer}>
        <LegalFooter />
      </div>
    </div>
  )
}

/** Persistent shell for steps G03–G11, so the stepper animates between steps. */
export function OnboardingLayout() {
  return (
    <OnboardingProgressProvider>
      <OnboardingFrame />
    </OnboardingProgressProvider>
  )
}
