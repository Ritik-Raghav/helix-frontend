import { createContext } from 'react'
import type { AuthUser } from '@/features/auth/model/types'
import type { ProgressResponse } from '../api/onboardingApi'
import type { OnboardingStepId } from '../config/steps'

/** Whether we know who the guest is yet. */
export type SessionState = 'checking' | 'signed-in' | 'signed-out'

export interface OnboardingProgress {
  session: SessionState
  /** The signed-in guest, once known. */
  guest: AuthUser | null
  completed: ReadonlySet<OnboardingStepId>
  /** Optimistic local update (e.g. before the server responds). */
  markComplete: (id: OnboardingStepId) => void
  /** Adopt the server's view after any onboarding API call. */
  applyServerProgress: (response: ProgressResponse) => void
  /** Progress within each step (0–1), shown as the gold connector fill. */
  stepProgress: Partial<Record<OnboardingStepId, number>>
  setStepProgress: (id: OnboardingStepId, value: number) => void
}

export const OnboardingProgressContext = createContext<OnboardingProgress | null>(null)
