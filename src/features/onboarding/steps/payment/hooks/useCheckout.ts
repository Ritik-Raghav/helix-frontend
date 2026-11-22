import { useCallback, useEffect, useState } from 'react'
import { toApiError, type ApiError } from '@/lib/api/errors'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { completeCheckout, getCheckout, type Checkout, type CheckoutResult } from '../api/checkoutApi'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Checkout }

const MESSAGE_FROM_SERVER = new Set([
  'PAYMENT_REQUIRED',
  'ONBOARDING_INCOMPLETE',
  'DIAGNOSTICS_INCOMPLETE',
  'LAB_ORDER_REJECTED',
  'LAB_UNAVAILABLE',
])

function describeError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to continue.'
  if (error.code && MESSAGE_FROM_SERVER.has(error.code)) return error.message
  return 'Something went wrong while placing your orders. Please try again.'
}

/** G11: load the order summary and payment, then place both orders (after PayPal confirms the payment, when it's on). */
export function useCheckout() {
  const { applyServerProgress, setStepProgress } = useOnboardingProgress()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getCheckout()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (active)
          setState({
            status: 'error',
            message: describeError(toApiError(err)),
          })
      })
    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  const apply = useCallback(
    ({ checkout, ...progress }: CheckoutResult) => {
      applyServerProgress(progress)
      setStepProgress('payment', 1)
      setState({ status: 'ready', data: checkout })
    },
    [applyServerProgress, setStepProgress],
  )

  const submit = useCallback(async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      apply(await completeCheckout())
    } catch (err) {
      setSubmitError(describeError(toApiError(err)))
    } finally {
      setSubmitting(false)
    }
  }, [apply])

  return { state, retry, submit, apply, submitting, submitError }
}
