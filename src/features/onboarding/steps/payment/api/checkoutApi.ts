import { apiClient } from '@/lib/api/client'
import type { ProgressResponse } from '../../../api/onboardingApi'
import type { BloodTestRequest, RingOrder } from '../../diagnostics/model/types'

export interface Checkout {
  bloodTest: BloodTestRequest | null
  ring: RingOrder | null
  /** Both orders have been placed. */
  completed: boolean
}

/** GET /api/onboarding/checkout: what is about to be ordered. */
export async function getCheckout(): Promise<Checkout> {
  const { data } = await apiClient.get<Checkout>('/onboarding/checkout')
  return data
}

/**
 * POST /api/onboarding/checkout: places the blood test with the laboratory (Hurdle) and the ring
 * order with the HELIXA team, then completes onboarding. No payment is taken yet.
 */
export async function completeCheckout(): Promise<ProgressResponse & { checkout: Checkout }> {
  const { data } = await apiClient.post<ProgressResponse & { checkout: Checkout }>('/onboarding/checkout', undefined, {
    timeout: 30_000,
  })
  return data
}
