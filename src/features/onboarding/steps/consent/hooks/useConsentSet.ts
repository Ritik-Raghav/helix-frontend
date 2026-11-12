import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { getConsents } from '../api/consentApi'
import type { ConsentSet } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: ConsentSet }

/** Loads the consent wording in force (and the guest's previous choices). */
export function useConsentSet() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getConsents()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!active) return
        const error = toApiError(err)
        setState({
          status: 'error',
          message:
            error.kind === 'network' || error.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection."
              : "We couldn't load the consent information.",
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
