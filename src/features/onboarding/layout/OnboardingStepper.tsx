import { useMemo } from 'react'
import { Stepper } from '@/components/ui/Stepper/Stepper'
import type { StepperStep } from '@/components/ui/Stepper/types'
import { ONBOARDING_STEPS, type OnboardingStepId } from '../config/steps'
import { useOnboardingProgress } from '../progress/useOnboardingProgress'

/** Maps onboarding progress onto the generic Stepper. */
export function OnboardingStepper({ currentStepId }: { currentStepId: OnboardingStepId }) {
  const { completed, stepProgress } = useOnboardingProgress()

  const steps = useMemo<StepperStep[]>(
    () =>
      ONBOARDING_STEPS.map((step) => {
        const status = step.id === currentStepId ? 'current' : completed.has(step.id) ? 'complete' : 'upcoming'
        return { id: step.id, label: step.label, status, href: status === 'complete' ? step.path : undefined }
      }),
    [completed, currentStepId],
  )

  return <Stepper steps={steps} currentProgress={stepProgress[currentStepId]} ariaLabel="Onboarding progress" />
}
