import { useEffect, useSyncExternalStore } from 'react'
import { getUnreadCounts } from '../api/notificationsApi'
import type { UnreadCounts } from '../model/types'

const POLL_MS = 60_000
const EMPTY: UnreadCounts = { messages: 0, notifications: 0 }

let counts = EMPTY
const listeners = new Set<() => void>()
let inFlight: Promise<void> | null = null

function publish(next: UnreadCounts) {
  if (next.messages === counts.messages && next.notifications === counts.notifications) return
  counts = next
  for (const listener of listeners) listener()
}

/** Re-checks the counts, e.g. after a conversation was opened or a notification read. */
export function refreshUnread() {
  inFlight ??= getUnreadCounts()
    .then(publish)
    .catch(() => undefined)
    .finally(() => {
      inFlight = null
    })
  return inFlight
}

/** Sets the counts directly when a response already carries them. */
export const setUnread = (next: Partial<UnreadCounts>) => publish({ ...counts, ...next })

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Unread replies and notifications for the bell, kept fresh every minute and when the tab regains focus. */
export function useUnreadCounts() {
  useEffect(() => {
    void refreshUnread()
    const tick = () => document.visibilityState === 'visible' && void refreshUnread()
    const timer = window.setInterval(tick, POLL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return useSyncExternalStore(subscribe, () => counts)
}
