const DAY_MS = 86_400_000

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const daysAgo = (iso: string, now = new Date()) =>
  Math.round((startOfDay(now).getTime() - startOfDay(new Date(iso)).getTime()) / DAY_MS)

const time = (iso: string) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

/** Thread list: "14:05" today, "Yesterday", "Mon" this week, then "4 Nov" (and the year when it differs). */
export function listTime(iso: string, now = new Date()) {
  const days = daysAgo(iso, now)
  if (days <= 0) return time(iso)
  if (days === 1) return 'Yesterday'
  const date = new Date(iso)
  if (days < 7) return new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(date)
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  }).format(date)
}

/** Day separator in a conversation: "Today", "Yesterday" or "Monday 4 November". */
export function dayLabel(iso: string, now = new Date()) {
  const days = daysAgo(iso, now)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  const date = new Date(iso)
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  }).format(date)
}

export const messageTime = time

export const sameDay = (a: string, b: string) => startOfDay(new Date(a)).getTime() === startOfDay(new Date(b)).getTime()

export type NotificationGroup = 'Today' | 'This week' | 'Earlier'

export function notificationGroup(iso: string, now = new Date()): NotificationGroup {
  const days = daysAgo(iso, now)
  if (days <= 0) return 'Today'
  return days < 7 ? 'This week' : 'Earlier'
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
