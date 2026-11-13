import { scheduleItemPath } from '@/config/routes'
import type { ScheduleItem } from './types'

/** Every item opens G38; the detail page links on to the consultation or blood test. */
export const itemHref = (item: Pick<ScheduleItem, 'id'>, back: string) => `${scheduleItemPath(item.id)}${back ? `?back=${encodeURIComponent(back)}` : ''}`

/** Missed, completed and past items are shown quieter. */
export const isQuiet = (item: Pick<ScheduleItem, 'status' | 'endsAt'>, now: number) =>
  item.status === 'missed' || item.status === 'completed' || new Date(item.endsAt).getTime() < now
