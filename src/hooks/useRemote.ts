import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '@/lib/api/errors'

export type RemoteState<T> = { status: 'loading' } | { status: 'error'; message: string; code?: string } | { status: 'ready'; data: T }

/**
 * Last data per key for this signed-in guest, so revisiting a page shows it at once while a fresh
 * copy loads in the background. Cleared on sign-out and when a different guest signs in.
 */
const remembered = new Map<string, unknown>()
let rememberedFor: string | null = null

export function clearRemoteCache() {
  remembered.clear()
  rememberedFor = null
}

/** Drop one key's remembered data after a change, so the next visit doesn't briefly show the old state. */
export function forgetRemote(key: string) {
  remembered.delete(key)
}

/** Store a fresh copy the app already has (e.g. from a save), so the next page shows it at once. */
export function rememberRemote<T>(key: string, data: T) {
  remembered.set(key, data)
}

/** Call with the signed-in guest's id: a different guest starts with an empty cache. */
export function setRemoteCacheOwner(userId: string) {
  if (rememberedFor !== userId) remembered.clear()
  rememberedFor = userId
}

const initialState = <T,>(key: string, remember: boolean): RemoteState<T> =>
  remember && remembered.has(key) ? { status: 'ready', data: remembered.get(key) as T } : { status: 'loading' }

interface RemoteOptions {
  /** Show the last loaded data at once on a revisit (default). Off for data that must always be fresh. */
  remember?: boolean
}

/** Loads data once (and again on `retry` or when `key` changes), with HELIXA's standard error wording. */
export function useRemote<T>(
  load: () => Promise<T>,
  key: string,
  failure: string,
  notFound = failure,
  { remember = true }: RemoteOptions = {},
) {
  const [state, setState] = useState<RemoteState<T>>(() => initialState<T>(key, remember))
  const [shownKey, setShownKey] = useState(key)
  const [attempt, setAttempt] = useState(0)

  // A new key (e.g. another consultation) starts from its own remembered data, or loading.
  if (shownKey !== key) {
    setShownKey(key)
    setState(initialState<T>(key, remember))
  }

  useEffect(() => {
    let active = true
    load()
      .then((data) => {
        if (remember) remembered.set(key, data)
        if (active) setState({ status: 'ready', data })
      })
      .catch((err: unknown) => {
        if (!active) return
        // Keep showing what we had if only the background refresh failed.
        if (remember && remembered.has(key)) return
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
    if (remember) remembered.delete(key)
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [key, remember])

  /** Replaces the data after an action returned a fresh copy. */
  const replace = useCallback(
    (data: T) => {
      if (remember) remembered.set(key, data)
      setState({ status: 'ready', data })
    },
    [key, remember],
  )

  return { state, retry, replace }
}
