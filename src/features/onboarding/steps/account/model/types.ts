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
  /** Proof from POST /auth/phone/verify; required when phone verification is on. */
  phoneVerificationToken?: string
  /** Proof from POST /auth/email/verify; required when email verification is on. */
  emailVerificationToken?: string
  eligibility: {
    isAdult: boolean
    isResident: boolean
    canReceiveMedication: boolean
  }
}

/** Why a code couldn't be sent, e.g. the number can't receive texts. */
export interface VerificationNotice {
  code: string
  message: string
}

export interface VerificationTargets {
  /** Masked destinations for display, e.g. "+44 ••• ••• 142". Email is null while only SMS codes are used. */
  email: string | null
  phone: string
  /** Seconds until a code can be re-sent. */
  resendAvailableIn: number
  notice?: VerificationNotice | null
}

export interface VerificationStatus extends VerificationTargets {
  verified: boolean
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
  phoneCode: string
  emailCode?: string
}

export interface VerifyContactResponse {
  user: AuthUser
  onboarding: OnboardingSnapshot
}

export interface ResendCodeResponse {
  resendAvailableIn: number
}
