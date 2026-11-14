import { createContext } from 'react'
import type { AuthUser, OnboardingState } from '@/features/auth/model/types'

/** The signed-in guest inside the app shell (onboarding is always complete here). */
export interface AppSession {
  user: AuthUser
  onboarding: OnboardingState
  signOut: () => Promise<void>
  updateUser: (user: AuthUser) => void
}

export const AppSessionContext = createContext<AppSession | null>(null)
