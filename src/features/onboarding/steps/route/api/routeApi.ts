import { apiClient } from '@/lib/api/client'
import type { GuestRoute } from '@/features/auth/model/types'
import type { ProgressResponse } from '../../../api/onboardingApi'

/** PUT /api/onboarding/route: records the guest's route (a flag, not a medical decision: BR-10). */
export async function setRoute(route: GuestRoute): Promise<ProgressResponse> {
  const { data } = await apiClient.put<ProgressResponse>('/onboarding/route', { route })
  return data
}
