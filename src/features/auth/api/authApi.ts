import { apiClient } from '@/lib/api/client'
import type { SignInValues } from '../model/signInSchema'
import type { SignInResponse } from '../model/types'

/**
 * POST /api/auth/sign-in
 * On success helix-backend sets an httpOnly session cookie and returns the user.
 */
export async function signIn(credentials: SignInValues): Promise<SignInResponse> {
  const { data } = await apiClient.post<SignInResponse>('/auth/sign-in', credentials)
  return data
}
