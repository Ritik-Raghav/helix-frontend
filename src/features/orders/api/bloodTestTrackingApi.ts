import { apiClient } from '@/lib/api/client'
import type { BloodTestTracking } from '../model/types'

/** GET /api/orders/blood-test/:orderId: the order, checked against the laboratory first. */
export async function getBloodTestTracking(orderId: string): Promise<BloodTestTracking> {
  const { data } = await apiClient.get<BloodTestTracking>(`/orders/blood-test/${encodeURIComponent(orderId)}`, {
    timeout: 30_000,
  })
  return data
}

/** POST /api/orders/blood-test/:orderId/kit-received: the guest confirms the kit arrived. */
export async function confirmKitReceived(orderId: string): Promise<BloodTestTracking> {
  const { data } = await apiClient.post<BloodTestTracking>(
    `/orders/blood-test/${encodeURIComponent(orderId)}/kit-received`,
  )
  return data
}
