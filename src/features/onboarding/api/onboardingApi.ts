import { apiClient } from '@/lib/api/client'
import type { AuthUser } from '@/features/auth/model/types'

/** Server view of onboarding, returned by every onboarding endpoint (and sign-up). */
export interface ProgressResponse {
  user: AuthUser
  onboarding: { currentStep: string; completedSteps: string[] }
}

/** GET /api/onboarding/progress (requires a session; 401 when signed out). */
export async function getProgress(): Promise<ProgressResponse> {
  const { data } = await apiClient.get<ProgressResponse>('/onboarding/progress')
  return data
}
