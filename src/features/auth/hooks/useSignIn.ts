import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { toApiError, type ApiError } from '@/lib/api/errors'
import { signIn as signInRequest } from '../api/authApi'
import { landingPathFor } from '../model/landing'
import type { SignInValues } from '../model/signInSchema'
import type { OnboardingState } from '../model/types'

function describeSignInError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  switch (error.status) {
    case 400:
    case 401:
      return 'The email or password you entered is incorrect.'
    case 423:
      return 'Your account is temporarily locked. Please contact the Concierge Desk.'
    case 429:
      return 'Too many attempts. Please wait a moment before trying again.'
    default:
      return 'Something went wrong while signing you in. Please try again.'
  }
}

interface LocationState {
  from?: string
}

export function useSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)

  const goIn = useCallback(
    (onboarding: OnboardingState) => {
      const landing = landingPathFor(onboarding)
      // Only honour a deep link once registration is complete.
      const redirectTo =
        landing === ROUTES.dashboard ? ((location.state as LocationState | null)?.from ?? landing) : landing
      navigate(redirectTo, { replace: true })
    },
    [location.state, navigate],
  )

  const signIn = useCallback(
    async (values: SignInValues) => {
      setError(null)
      try {
        const { onboarding } = await signInRequest(values)
        goIn(onboarding)
      } catch (err) {
        setError(describeSignInError(toApiError(err)))
      }
    },
    [goIn],
  )

  const clearError = useCallback(() => setError(null), [])

  return { signIn, error, clearError }
}
