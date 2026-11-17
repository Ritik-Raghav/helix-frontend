import { useCallback, useState } from 'react'
import { useRemote } from '@/hooks/useRemote'
import { toApiError } from '@/lib/api/errors'
import {
  acknowledgeNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notificationsApi'
import type { AppNotification, NotificationList } from '../model/types'
import { usePolling } from './usePolling'
import { setUnread } from './useUnreadCounts'

const POLL_MS = 60_000

/** The Notifications tab: read on open, mark all read, and acknowledge the items that require it. */
export function useNotifications() {
  const remote = useRemote(getNotifications, 'messages:notifications', "We couldn't load your notifications. Please try again.")
  const { state, replace } = remote
  const [actionError, setActionError] = useState<string | null>(null)

  const show = useCallback(
    (list: NotificationList) => {
      replace(list)
      setUnread({ notifications: list.unread })
    },
    [replace],
  )

  usePolling(() => getNotifications().then(show).catch(() => undefined), POLL_MS)

  const patch = useCallback(
    (updated: AppNotification) => {
      if (state.status !== 'ready') return
      const notifications = state.data.notifications.map((item) => (item.id === updated.id ? updated : item))
      show({ notifications, unread: notifications.filter((item) => !item.readAt).length })
    },
    [state, show],
  )

  const markRead = useCallback(
    (item: AppNotification) => {
      if (item.readAt) return
      patch({ ...item, readAt: new Date().toISOString() })
      void markNotificationRead(item.id).catch(() => undefined)
    },
    [patch],
  )

  const markAll = useCallback(async () => {
    setActionError(null)
    try {
      show(await markAllNotificationsRead())
    } catch (err) {
      setActionError(toApiError(err).kind === 'http' ? "We couldn't update your notifications." : "We couldn't reach HELIXA.")
    }
  }, [show])

  const acknowledge = useCallback(
    async (item: AppNotification) => {
      setActionError(null)
      try {
        patch(await acknowledgeNotification(item.id))
      } catch {
        setActionError("We couldn't record that. Please try again.")
      }
    },
    [patch],
  )

  return { ...remote, markRead, markAll, acknowledge, actionError }
}
