import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { GuestRoute } from '@/features/auth/model/types'
import { toApiError, type ApiError } from '@/lib/api/errors'
import { getNextStep } from '../../../config/steps'
import { useOnboardingProgress } from '../../../progress/useOnboardingProgress'
import { setRoute } from '../api/routeApi'

function describeRouteError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to continue.'
  if (error.code === 'ROUTE_LOCKED') return 'Your route is confirmed. Changes can be requested from your profile.'
  return 'Something went wrong while saving your route. Please try again.'
}

/** G04: choose a route, save it, then move to the next step. */
export function useRouteSelection() {
  const navigate = useNavigate()
  const { guest, applyServerProgress, setStepProgress } = useOnboardingProgress()
  // A choice made on this visit wins; otherwise show the route already saved.
  const [chosen, setChosen] = useState<GuestRoute | null>(null)
  const route = chosen ?? guest?.route ?? null
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const select = useCallback(
    (value: GuestRoute) => {
      setChosen(value)
      setError(null)
      // Choosing fills half the connector; saving completes the step.
      setStepProgress('route', 0.5)
    },
    [setStepProgress],
  )

  const submit = useCallback(async () => {
    if (!route) return
    setSubmitting(true)
    setError(null)
    try {
      applyServerProgress(await setRoute(route))
      setStepProgress('route', 1)
      const next = getNextStep('route')
      if (next) navigate(next.path)
    } catch (err) {
      setError(describeRouteError(toApiError(err)))
      setSubmitting(false)
    }
  }, [applyServerProgress, navigate, route, setStepProgress])

  return { route, select, submit, submitting, error }
}
