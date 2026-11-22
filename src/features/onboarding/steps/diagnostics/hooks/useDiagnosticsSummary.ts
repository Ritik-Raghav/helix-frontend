import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { getCheckout, type Checkout } from '../../payment/api/checkoutApi'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Checkout }

/** G10: the saved blood test and ring, from the same source as the payment step. */
export function useDiagnosticsSummary() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getCheckout()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((error: unknown) => {
        if (!active) return
        const apiError = toApiError(error)
        const offline = apiError.kind === 'network' || apiError.kind === 'timeout'
        setState({
          status: 'error',
          message: offline
            ? "We couldn't reach HELIXA. Please check your connection and try again."
            : "We couldn't load your diagnostics.",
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

  return { state, retry }
}
