import { apiClient } from '@/lib/api/client'

export interface ResetChallenge {
  /** Signed reference to this reset (20 minutes); not a session. */
  token: string
  resendAvailableIn: number
  expiresInMinutes: number
}

/** POST /api/auth/password/forgot: texts a code to the account's mobile number. Same answer for any email. */
export async function startPasswordReset(email: string): Promise<ResetChallenge> {
  const { data } = await apiClient.post<ResetChallenge>('/auth/password/forgot', { email })
  return data
}

/** POST /api/auth/password/resend */
export async function resendPasswordReset(token: string): Promise<ResetChallenge> {
  const { data } = await apiClient.post<ResetChallenge>('/auth/password/resend', { token })
  return data
}

/** POST /api/auth/password/reset: sets the new password and signs every device out. */
export async function completePasswordReset(body: { token: string; code: string; newPassword: string }): Promise<void> {
  await apiClient.post('/auth/password/reset', body)
}
