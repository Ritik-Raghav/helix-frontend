import { toApiError } from '@/lib/api/errors'

const SERVER_MESSAGES = new Set([
  'ONBOARDING_INCOMPLETE',
  'DIAGNOSTICS_INCOMPLETE',
  'ALREADY_PAID',
  'WRONG_PAYMENT_KIND',
  'PAYMENT_DECLINED',
  'PAYMENT_FAILED',
  'PAYMENT_NOT_APPROVED',
  'PAYMENT_NOT_FOUND',
  'PAYMENT_PROCESSING',
  'PAYMENT_UNAVAILABLE',
  'LAB_ORDER_REJECTED',
  'LAB_UNAVAILABLE',
])

/** What to tell the guest when a PayPal step fails. */
export function describePaymentError(error: unknown) {
  const apiError = toApiError(error)
  if (apiError.kind === 'network' || apiError.kind === 'timeout') {
    return "We couldn't reach HELIXA. Please check your connection; if you approved the payment, it is safe to try again."
  }
  if (apiError.code && SERVER_MESSAGES.has(apiError.code)) return apiError.message
  return 'Something went wrong with the payment. Please try again.'
}
