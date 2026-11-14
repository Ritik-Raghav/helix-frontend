import { useRemote } from '@/hooks/useRemote'
import { getSchedule, getScheduleItem } from '../api/scheduleApi'

export const useSchedule = (start: Date, end: Date) =>
  useRemote(() => getSchedule(start, end), `${start.toISOString()}|${end.toISOString()}`, "We couldn't load your schedule.")

export const useScheduleItem = (id: string) =>
  useRemote(
    () => getScheduleItem(id),
    `schedule:${id}`,
    "We couldn't load this appointment.",
    "We couldn't find that appointment.",
  )
