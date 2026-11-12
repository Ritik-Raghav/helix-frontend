import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { getBloodTestSetup } from '../api/bloodTestApi'
import type { BloodTestSetup } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: BloodTestSetup }

/** Loads the included blood test (from the laboratory) and the guest's saved request. */
export function useBloodTestSetup() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getBloodTestSetup()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!active) return
        const error = toApiError(err)
        setState({
          status: 'error',
          message:
            error.kind === 'network' || error.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection."
              : error.code === 'LAB_UNAVAILABLE' || error.code === 'LAB_PRODUCT_UNAVAILABLE'
                ? "We couldn't load your blood test details from the laboratory just now."
                : "We couldn't load your blood test details.",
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
