import { clearCachedMe } from '@/features/app/session/meCache'
import { apiClient } from '@/lib/api/client'
import type { AuthUser } from '@/features/auth/model/types'
import type {
  ContactChannel,
  ResendCodeResponse,
  SignUpRequest,
  SignUpResponse,
  VerifyContactRequest,
} from '../model/types'

/** POST /api/auth/sign-up: creates an unverified account and sends both codes. */
export async function signUp(body: SignUpRequest): Promise<SignUpResponse> {
  clearCachedMe()
  const { data } = await apiClient.post<SignUpResponse>('/auth/sign-up', body)
  return data
}

/** POST /api/auth/verify-contact: confirms the email and phone codes. */
export async function verifyContact(body: VerifyContactRequest): Promise<{ user: AuthUser }> {
  const { data } = await apiClient.post<{ user: AuthUser }>('/auth/verify-contact', body)
  return data
}

/** POST /api/auth/verify-contact/resend: sends a fresh code to one channel. */
export async function resendCode(channel: ContactChannel): Promise<ResendCodeResponse> {
  const { data } = await apiClient.post<ResendCodeResponse>('/auth/verify-contact/resend', { channel })
  return data
}
