export type GuestRoute = 'voyage' | 'non-voyage'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  route: GuestRoute | null
}

/** The guest's place in onboarding (`currentStep` is "complete" once registration is finished). */
export interface OnboardingState {
  currentStep: string
  completedSteps: string[]
}

export interface SignInResponse {
  user: AuthUser
  onboarding: OnboardingState
}

export type MeResponse = SignInResponse
