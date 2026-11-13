import { apiClient } from '@/lib/api/client'
import type { CollectionAddress } from '@/features/onboarding/steps/diagnostics/model/types'
import type { OrderList, RingTracking } from '../model/types'

const ring = (orderId: string) => `/orders/ring/${encodeURIComponent(orderId)}`

/** GET /api/orders: every order sent to a provider (checks the laboratory for blood test updates first). */
export async function getOrders(): Promise<OrderList> {
  const { data } = await apiClient.get<OrderList>('/orders', { timeout: 30_000 })
  return data
}

/** GET /api/orders/ring/:orderId (G19) */
export async function getRingTracking(orderId: string): Promise<RingTracking> {
  const { data } = await apiClient.get<RingTracking>(ring(orderId))
  return data
}

/** PATCH …/size: only until the ring is dispatched. */
export async function changeRingSize(orderId: string, size: number): Promise<RingTracking> {
  const { data } = await apiClient.patch<RingTracking>(`${ring(orderId)}/size`, { size })
  return data
}

/** PATCH …/address: only until the ring is dispatched. */
export async function changeRingAddress(orderId: string, address: CollectionAddress): Promise<RingTracking> {
  const { data } = await apiClient.patch<RingTracking>(`${ring(orderId)}/address`, { address })
  return data
}
