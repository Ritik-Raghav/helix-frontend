import type { AuthUser } from '@/features/auth/model/types'

export type ContactChannel = 'email' | 'phone'

export interface SignUpRequest {
  fullName: string
  email: string
  /** E.164, e.g. "+447700900142". */
  phone: string
  dateOfBirth: string // YYYY-MM-DD
  countryOfResidence: string // ISO 3166-1 alpha-2
  password: string
  eligibility: {
    isAdult: boolean
    isResident: boolean
    canReceiveMedication: boolean
  }
}

export interface VerificationTargets {
  /** Masked destinations for display, e.g. "el•••@example.com". */
  email: string
  phone: string
  /** Seconds until a code can be re-sent. */
  resendAvailableIn: number
}

export interface OnboardingSnapshot {
  currentStep: string
  completedSteps: string[]
}

export interface SignUpResponse {
  user: AuthUser
  onboarding: OnboardingSnapshot
  /** null when the server doesn't require email/SMS codes: the account is ready. */
  verification: VerificationTargets | null
}

export interface VerifyContactRequest {
  emailCode: string
  phoneCode: string
}

export interface ResendCodeResponse {
  resendAvailableIn: number
}
