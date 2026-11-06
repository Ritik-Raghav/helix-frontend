import { apiClient } from '@/lib/api/client'
import type { CollectionAddress, RingOrder, RingSetup } from '../model/types'

/** GET /api/onboarding/diagnostics/ring: available sizes, the saved order and a suggested address. */
export async function getRingSetup(): Promise<RingSetup> {
  const { data } = await apiClient.get<RingSetup>('/onboarding/diagnostics/ring')
  return data
}

export interface SaveRingOrderRequest {
  /** Null when a sizing kit is requested. */
  size: number | null
  sizingKit: boolean
  address: CollectionAddress
}

/** PUT /api/onboarding/diagnostics/ring: creates or updates the draft ring order. */
export async function saveRingOrder(body: SaveRingOrderRequest): Promise<RingOrder> {
  const { data } = await apiClient.put<{ order: RingOrder }>('/onboarding/diagnostics/ring', body)
  return data.order
}
