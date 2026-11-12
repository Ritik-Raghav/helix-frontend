import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { getRingSetup } from '../api/ringApi'
import type { RingSetup } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: RingSetup }

/** Loads ring sizes, the guest's saved ring order and a suggested delivery address. */
export function useRingSetup() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getRingSetup()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!active) return
        const error = toApiError(err)
        setState({
          status: 'error',
          message:
            error.kind === 'network' || error.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection."
              : "We couldn't load your ring details.",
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
