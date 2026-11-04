import { apiClient } from '@/lib/api/client'
import type { BloodTestRequest, BloodTestSetup, CollectionAddress, TimeSlot } from '../model/types'

/** GET /api/onboarding/diagnostics/blood-test: the included test plus the guest's saved request. */
export async function getBloodTestSetup(): Promise<BloodTestSetup> {
  const { data } = await apiClient.get<BloodTestSetup>('/onboarding/diagnostics/blood-test')
  return data
}

export interface SaveBloodTestRequest {
  address: CollectionAddress
  /** Only for home visits (YYYY-MM-DD). */
  preferredWindow: { from: string; to: string } | null
  preferredTimeSlot: TimeSlot | null
}

/** PUT /api/onboarding/diagnostics/blood-test: creates or updates the draft request. */
export async function saveBloodTestRequest(body: SaveBloodTestRequest): Promise<BloodTestRequest> {
  const { data } = await apiClient.put<{ request: BloodTestRequest }>('/onboarding/diagnostics/blood-test', body)
  return data.request
}
