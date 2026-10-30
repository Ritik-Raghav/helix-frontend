import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { toApiError, type ApiError } from '@/lib/api/errors'
import { signIn as signInRequest } from '../api/authApi'
import type { SignInValues } from '../model/signInSchema'

function describeSignInError(error: ApiError): string {
  if (error.kind === 'network' || error.kind === 'timeout') {
    return "We couldn't reach HELIX. Please check your connection and try again."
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

  const signIn = useCallback(
    async (values: SignInValues) => {
      setError(null)
      try {
        await signInRequest(values)
        const redirectTo = (location.state as LocationState | null)?.from ?? ROUTES.dashboard
        navigate(redirectTo, { replace: true })
      } catch (err) {
        setError(describeSignInError(toApiError(err)))
      }
    },
    [location.state, navigate],
  )

  const clearError = useCallback(() => setError(null), [])

  return { signIn, error, clearError }
}
