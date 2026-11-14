import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import { getMe, signOut as signOutRequest } from '@/features/auth/api/authApi'
import type { AuthUser, MeResponse } from '@/features/auth/model/types'
import { clearRemoteCache, setRemoteCacheOwner } from '@/hooks/useRemote'
import { toApiError } from '@/lib/api/errors'
import { clearCachedMe, readCachedMe, writeCachedMe } from './meCache'

type State = { status: 'checking' } | { status: 'signed-out' } | { status: 'error' } | { status: 'ready'; me: MeResponse }

/** Cached by the onboarding stepper; cleared so the next guest starts clean. */
const ONBOARDING_CACHE_KEY = 'helix.onboarding.completed'

/** Loads the guest behind the session cookie and offers sign-out. */
export function useSessionLoader() {
  const navigate = useNavigate()
  // A reload shows the app straight away from this tab's last check; the request below confirms it.
  const [state, setState] = useState<State>(() => {
    const cached = readCachedMe()
    return cached ? { status: 'ready', me: cached } : { status: 'checking' }
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getMe()
      .then((me) => {
        setRemoteCacheOwner(me.user.id)
        writeCachedMe(me)
        if (active) setState({ status: 'ready', me })
      })
      .catch((err: unknown) => {
        if (!active) return
        if (toApiError(err).status === 401) {
          clearCachedMe()
          clearRemoteCache()
          setState({ status: 'signed-out' })
          return
        }
        // Network trouble: keep showing the app if this tab already knew the guest.
        setState((current) => (current.status === 'ready' ? current : { status: 'error' }))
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
      clearCachedMe()
      clearRemoteCache()
      navigate(ROUTES.signIn, { replace: true })
    }
  }, [navigate])

  /** Applies account changes made inside the app (e.g. a new email on the profile). */
  const updateUser = useCallback(
    (user: AuthUser) =>
      setState((current) => {
        if (current.status !== 'ready') return current
        const me = { ...current.me, user }
        writeCachedMe(me)
        return { status: 'ready', me }
      }),
    [],
  )

  return { state, retry, signOut, updateUser }
}
