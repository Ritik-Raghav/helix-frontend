import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { confirmKitReceived, getBloodTestTracking } from '../api/bloodTestTrackingApi'
import type { BloodTestTracking } from '../model/types'

type State =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: BloodTestTracking }

/** G16: loads one blood test (synced with the laboratory) and confirms kit receipt. */
export function useBloodTestTracking(orderId: string) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [confirming, setConfirming] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getBloodTestTracking(orderId)
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!active) return
        const error = toApiError(err)
        if (error.status === 404) return setState({ status: 'not-found' })
        setState({
          status: 'error',
          message:
            error.kind === 'network' || error.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection."
              : "We couldn't load your blood test.",
        })
      })
    return () => {
      active = false
    }
  }, [orderId, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  const confirmReceipt = useCallback(async () => {
    setConfirming(true)
    setActionError(null)
    try {
      setState({ status: 'ready', data: await confirmKitReceived(orderId) })
    } catch {
      setActionError("We couldn't record that just now. Please try again.")
    } finally {
      setConfirming(false)
    }
  }, [orderId])

  return { state, retry, confirmReceipt, confirming, actionError }
}
