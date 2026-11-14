import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { getMe, signOut as signOutRequest } from '@/features/auth/api/authApi'
import type { AuthUser, MeResponse } from '@/features/auth/model/types'
import { clearRemoteCache, setRemoteCacheOwner } from '@/hooks/useRemote'
import { toApiError } from '@/lib/api/errors'

type State = { status: 'checking' } | { status: 'signed-out' } | { status: 'error' } | { status: 'ready'; me: MeResponse }

/** Cached by the onboarding stepper; cleared so the next guest starts clean. */
const ONBOARDING_CACHE_KEY = 'helix.onboarding.completed'

/** Loads the guest behind the session cookie and offers sign-out. */
export function useSessionLoader() {
  const navigate = useNavigate()
  const [state, setState] = useState<State>({ status: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getMe()
      .then((me) => {
        setRemoteCacheOwner(me.user.id)
        if (active) setState({ status: 'ready', me })
      })
      .catch((err: unknown) => {
        if (!active) return
        setState({ status: toApiError(err).status === 401 ? 'signed-out' : 'error' })
      })
    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'checking' })
    setAttempt((n) => n + 1)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await signOutRequest()
    } finally {
      sessionStorage.removeItem(ONBOARDING_CACHE_KEY)
      clearRemoteCache()
      navigate(ROUTES.signIn, { replace: true })
    }
  }, [navigate])

  /** Applies account changes made inside the app (e.g. a new email on the profile). */
  const updateUser = useCallback(
    (user: AuthUser) => setState((current) => (current.status === 'ready' ? { status: 'ready', me: { ...current.me, user } } : current)),
    [],
  )

  return { state, retry, signOut, updateUser }
}
