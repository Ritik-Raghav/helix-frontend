import type { ScheduleView } from './types'

/** All calendar maths runs in the browser's own time zone: guests see times where they are (PRD G37). */
export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Weeks start on Monday (UK). */
export function startOfWeek(date: Date) {
  const day = startOfDay(date)
  return addDays(day, -((day.getDay() + 6) % 7))
}

export const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1)

export const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/** "2026-11-16" in local time (used in the URL). */
export const toKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export function fromKey(key: string | null): Date {
  const match = key?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return startOfDay(new Date())
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? startOfDay(new Date()) : date
}

const AGENDA_DAYS = 28

/** The days a view shows, as [start, end) in local midnight dates. Month shows whole weeks. */
export function rangeFor(view: ScheduleView, anchor: Date): { start: Date; end: Date } {
  if (view === 'day') return { start: startOfDay(anchor), end: addDays(anchor, 1) }
  if (view === 'week') {
    const start = startOfWeek(anchor)
    return { start, end: addDays(start, 7) }
  }
  if (view === 'month') {
    const first = startOfMonth(anchor)
    const start = startOfWeek(first)
    const nextMonth = new Date(first.getFullYear(), first.getMonth() + 1, 1)
    const end = addDays(startOfWeek(addDays(nextMonth, -1)), 7)
    return { start, end }
  }
  return { start: startOfDay(anchor), end: addDays(anchor, AGENDA_DAYS) }
}

/** Where the previous / next buttons go. */
export function shift(view: ScheduleView, anchor: Date, step: 1 | -1) {
  if (view === 'day') return addDays(anchor, step)
  if (view === 'week') return addDays(anchor, 7 * step)
  if (view === 'month') return new Date(anchor.getFullYear(), anchor.getMonth() + step, 1)
  return addDays(anchor, AGENDA_DAYS * step)
}

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', options)
const dayMonth = fmt({ day: 'numeric', month: 'long' })
const dayMonthYear = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
const monthYear = fmt({ month: 'long', year: 'numeric' })
const longDay = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** "10 – 16 November 2026", "November 2026", "Monday 16 November 2026". */
export function rangeLabel(view: ScheduleView, anchor: Date) {
  if (view === 'day') return longDay.format(anchor)
  if (view === 'month') return monthYear.format(anchor)
  const { start, end } = rangeFor(view, anchor)
  const last = addDays(end, -1)
  if (start.getMonth() === last.getMonth()) return `${start.getDate()} – ${dayMonthYear.format(last)}`
  if (start.getFullYear() === last.getFullYear()) return `${dayMonth.format(start)} – ${dayMonthYear.format(last)}`
  return `${dayMonthYear.format(start)} – ${dayMonthYear.format(last)}`
}

export const formatTime = (iso: string) => fmt({ hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
export const weekdayShort = (date: Date) => fmt({ weekday: 'short' }).format(date)
export const weekdayLong = (date: Date) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(date)

/** "GMT", "GMT+5:30": the guest's zone, shown beside times. */
export function zoneLabel(date = new Date()) {
  return fmt({ timeZoneName: 'short' }).formatToParts(date).find((part) => part.type === 'timeZoneName')?.value ?? ''
}

export const minutesIntoDay = (date: Date) => date.getHours() * 60 + date.getMinutes()
