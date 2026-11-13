import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'

export type RemoteState<T> = { status: 'loading' } | { status: 'error'; message: string; code?: string } | { status: 'ready'; data: T }

/** Loads data once (and again on `retry` or when `key` changes), with HELIXA's standard error wording. */
export function useRemote<T>(load: () => Promise<T>, key: string, failure: string, notFound = failure) {
  const [state, setState] = useState<RemoteState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    load()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!active) return
        const error = toApiError(err)
        setState({
          status: 'error',
          code: error.code,
          message:
            error.kind === 'network' || error.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection."
              : error.status === 404
                ? notFound
                : (error.status === 409 || error.status === 422) && error.message
                  ? error.message
                  : failure,
        })
      })
    return () => {
      active = false
    }
    // `load` is recreated each render; `key` and `attempt` decide when to fetch again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  /** Replaces the data after an action returned a fresh copy. */
  const replace = useCallback((data: T) => setState({ status: 'ready', data }), [])

  return { state, retry, replace }
}
