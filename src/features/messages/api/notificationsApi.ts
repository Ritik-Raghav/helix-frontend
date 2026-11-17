import { apiClient } from '@/lib/api/client'
import type { AppNotification, NotificationList, UnreadCounts } from '../model/types'

/** GET /api/notifications: the latest notifications (message notices are in the Messages tab). */
export async function getNotifications(): Promise<NotificationList> {
  const { data } = await apiClient.get<NotificationList>('/notifications')
  return data
}

/** GET /api/notifications/unread: unread replies and notifications, for the bell. */
export async function getUnreadCounts(): Promise<UnreadCounts> {
  const { data } = await apiClient.get<UnreadCounts>('/notifications/unread')
  return data
}

/** POST /api/notifications/:id/read */
export async function markNotificationRead(id: string): Promise<AppNotification> {
  const { data } = await apiClient.post<{ notification: AppNotification }>(`/notifications/${encodeURIComponent(id)}/read`)
  return data.notification
}

/** POST /api/notifications/read-all: everything except items that must be acknowledged. */
export async function markAllNotificationsRead(): Promise<NotificationList> {
  const { data } = await apiClient.post<NotificationList>('/notifications/read-all')
  return data
}

/** POST /api/notifications/:id/acknowledge: for urgent findings and onboard schedule changes. */
export async function acknowledgeNotification(id: string): Promise<AppNotification> {
  const { data } = await apiClient.post<{ notification: AppNotification }>(`/notifications/${encodeURIComponent(id)}/acknowledge`)
  return data.notification
}
