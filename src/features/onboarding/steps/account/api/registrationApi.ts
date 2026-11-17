import { clearCachedMe } from '@/features/app/session/meCache'
import { apiClient } from '@/lib/api/client'
import type { AuthUser } from '@/features/auth/model/types'
import type {
  ContactChannel,
  ResendCodeResponse,
  SignUpRequest,
  SignUpResponse,
  VerificationStatus,
  VerificationTargets,
  VerifyContactRequest,
  VerifyContactResponse,
} from '../model/types'

/** POST /api/auth/sign-up: creates the account; when verification is on, it stays pending and an SMS code is sent. */
export async function signUp(body: SignUpRequest): Promise<SignUpResponse> {
  clearCachedMe()
  const { data } = await apiClient.post<SignUpResponse>('/auth/sign-up', body)
  return data
}

/** POST /api/auth/verify-contact: confirms the SMS code and activates the account. */
export async function verifyContact(body: VerifyContactRequest): Promise<VerifyContactResponse> {
  const { data } = await apiClient.post<VerifyContactResponse>('/auth/verify-contact', body)
  return data
}

/** GET /api/auth/verify-contact: an account waiting for its code (e.g. after leaving and signing in again). */
export async function getVerificationStatus(): Promise<VerificationStatus> {
  const { data } = await apiClient.get<VerificationStatus>('/auth/verify-contact')
  return data
}

/** POST /api/auth/verify-contact/phone: corrects the number before it is verified and sends a new code. */
export async function changePendingPhone(phone: string): Promise<{ user: AuthUser; verification: VerificationTargets }> {
  const { data } = await apiClient.post<{ user: AuthUser; verification: VerificationTargets }>('/auth/verify-contact/phone', {
    phone,
  })
  return data
}

/** POST /api/auth/verify-contact/resend: sends a fresh code to one channel. */
export async function resendCode(channel: ContactChannel): Promise<ResendCodeResponse> {
  const { data } = await apiClient.post<ResendCodeResponse>('/auth/verify-contact/resend', { channel })
  return data
}

export interface SignUpOptions {
  phoneVerification: boolean
  emailVerification: boolean
}

/** GET /api/auth/sign-up-options: whether the mobile number and the email must be verified on the form. */
export async function getSignUpOptions(): Promise<SignUpOptions> {
  const { data } = await apiClient.get<Partial<SignUpOptions>>('/auth/sign-up-options')
  return { phoneVerification: Boolean(data.phoneVerification), emailVerification: Boolean(data.emailVerification) }
}

/** POST /api/auth/phone/send: texts a 6-digit code to the number (before the account exists). */
export async function sendPhoneCode(phone: string): Promise<{ sentTo: string; resendAvailableIn: number }> {
  const { data } = await apiClient.post<{ sentTo: string; resendAvailableIn: number }>('/auth/phone/send', { phone })
  return data
}

/** POST /api/auth/phone/verify: checks the code; returns proof the number is verified, sent with the sign-up. */
export async function verifyPhoneCode(phone: string, code: string): Promise<{ verificationToken: string }> {
  const { data } = await apiClient.post<{ verificationToken: string }>('/auth/phone/verify', { phone, code })
  return data
}

/** POST /api/auth/email/send: emails a 6-digit code to the address (before the account exists). */
export async function sendEmailCode(email: string): Promise<{ sentTo: string; resendAvailableIn: number }> {
  const { data } = await apiClient.post<{ sentTo: string; resendAvailableIn: number }>('/auth/email/send', { email })
  return data
}

/** POST /api/auth/email/verify: checks the code; returns proof the address is verified, sent with the sign-up. */
export async function verifyEmailCode(email: string, code: string): Promise<{ verificationToken: string }> {
  const { data } = await apiClient.post<{ verificationToken: string }>('/auth/email/verify', { email, code })
  return data
}
