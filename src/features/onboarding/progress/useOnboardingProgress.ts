import { use } from 'react'
import { OnboardingProgressContext } from './OnboardingProgressContext'

export function useOnboardingProgress() {
  const context = use(OnboardingProgressContext)
  if (!context) throw new Error('useOnboardingProgress must be used inside <OnboardingProgressProvider>')
  return context
}
