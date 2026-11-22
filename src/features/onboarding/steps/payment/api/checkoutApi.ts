import { apiClient } from '@/lib/api/client'
import type { ProgressResponse } from '../../../api/onboardingApi'
import type { BloodTestRequest, RingOrder } from '../../diagnostics/model/types'

export interface CheckoutPayment {
  provider: 'paypal'
  /** "sandbox" takes no real money. */
  environment: 'sandbox' | 'live'
  /** Voyage pays the package once; Non-Voyage starts a monthly membership. */
  kind: 'package' | 'membership'
  status: 'unpaid' | 'processing' | 'paid'
  product: {
    name: string
    description: string
    amountMinor: number
    currency: string
    interval: 'month' | 'year' | null
    inclusions: string[]
  }
}

export interface Checkout {
  bloodTest: BloodTestRequest | null
  ring: RingOrder | null
  /** Both orders have been placed. */
  completed: boolean
  /** Null when online payment is switched off (orders are placed without a payment). */
  payment: CheckoutPayment | null
}

export type CheckoutResult = ProgressResponse & { checkout: Checkout }

/** GET /api/onboarding/checkout: what is about to be ordered, and what is to be paid. */
export async function getCheckout(): Promise<Checkout> {
  const { data } = await apiClient.get<Checkout>('/onboarding/checkout')
  return data
}

/**
 * POST /api/onboarding/checkout: places the blood test with the laboratory (Hurdle) and the ring order with the
 * HELIXA team, then completes onboarding. With PayPal on, only once the payment is confirmed.
 */
export async function completeCheckout(): Promise<CheckoutResult> {
  const { data } = await apiClient.post<CheckoutResult>('/onboarding/checkout', undefined, { timeout: 30_000 })
  return data
}

/** POST /api/onboarding/checkout/paypal/order: a PayPal order for the Voyage package. */
export async function startPayPalOrder(): Promise<string> {
  const { data } = await apiClient.post<{ orderId: string }>('/onboarding/checkout/paypal/order')
  return data.orderId
}

/** POST …/paypal/order/:id/capture: takes the approved payment, then places the orders. */
export async function capturePayPalOrder(orderId: string): Promise<CheckoutResult> {
  const { data } = await apiClient.post<CheckoutResult>(
    `/onboarding/checkout/paypal/order/${encodeURIComponent(orderId)}/capture`,
    undefined,
    { timeout: 45_000 },
  )
  return data
}

/** POST /api/onboarding/checkout/paypal/subscription: the server creates the PayPal subscription for the guest to approve. */
export async function startMembership(): Promise<{ subscriptionId: string }> {
  const { data } = await apiClient.post<{ subscriptionId: string }>('/onboarding/checkout/paypal/subscription')
  return data
}

/** GET …/paypal/subscription/:id: whether PayPal has the subscription active yet (no side effects). */
export async function getMembershipStatus(
  subscriptionId: string,
): Promise<{ status: 'pending' | 'active' | 'failed' }> {
  const { data } = await apiClient.get<{ status: 'pending' | 'active' | 'failed' }>(
    `/onboarding/checkout/paypal/subscription/${encodeURIComponent(subscriptionId)}`,
  )
  return data
}

/** POST …/paypal/subscription/:id/confirm: checks the subscription with PayPal, then places the orders. */
export async function confirmMembership(subscriptionId: string): Promise<CheckoutResult> {
  const { data } = await apiClient.post<CheckoutResult>(
    `/onboarding/checkout/paypal/subscription/${encodeURIComponent(subscriptionId)}/confirm`,
    undefined,
    { timeout: 45_000 },
  )
  return data
}
