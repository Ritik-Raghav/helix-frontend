import { clearCachedMe } from '@/features/app/session/meCache'
import { apiClient } from '@/lib/api/client'
import type { SignInValues } from '../model/signInSchema'
import type { MeResponse, SignInResponse } from '../model/types'

/**
 * POST /api/auth/sign-in
 * On success helix-backend sets an httpOnly session cookie and returns the user.
 */
export async function signIn(credentials: SignInValues): Promise<SignInResponse> {
  clearCachedMe()
  const { data } = await apiClient.post<SignInResponse>('/auth/sign-in', credentials)
  return data
}

/** GET /api/auth/me: the signed-in guest and their onboarding state (401 when signed out). */
export async function getMe(): Promise<MeResponse> {
  const { data } = await apiClient.get<MeResponse>('/auth/me')
  return data
}

/** POST /api/auth/sign-out: revokes the session and clears the cookie. */
export async function signOut(): Promise<void> {
  clearCachedMe()
  await apiClient.post('/auth/sign-out')
}
