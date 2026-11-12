import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'
import { getAssessment, type AssessmentData } from '../api/assessmentApi'

type LoaderState =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: AssessmentData }

/** Loads the questionnaire template and the guest's saved draft from the server. */
export function useAssessmentLoader() {
  const [state, setState] = useState<LoaderState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getAssessment()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!active) return
        const error = toApiError(err)
        setState({
          status: 'error',
          message:
            error.kind === 'network' || error.kind === 'timeout'
              ? "We couldn't reach HELIXA. Please check your connection."
              : "We couldn't load your health assessment.",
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
