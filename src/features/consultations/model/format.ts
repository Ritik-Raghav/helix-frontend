/** The browser's IANA time zone: guests see times where they are, wherever they travel. */
export const guestTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London'

const formatter = (options: Intl.DateTimeFormatOptions, timeZone = guestTimeZone()) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, ...options })

/** "Thu 20 Nov" */
export const formatDay = (iso: string) => formatter({ weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso))

/** "Thursday 20 November" */
export const formatLongDay = (iso: string) =>
  formatter({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso))

/** "14:00" */
export const formatTime = (iso: string) => formatter({ hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

/** "GMT", "CET", "GMT+5:30" for the guest's zone at that moment. */
export function zoneLabel(iso: string) {
  const part = formatter({ timeZoneName: 'short' })
    .formatToParts(new Date(iso))
    .find((p) => p.type === 'timeZoneName')
  return part?.value ?? ''
}

/** "Thu 20 Nov, 14:00 GMT" */
export const formatWhen = (iso: string) => `${formatDay(iso)}, ${formatTime(iso)} ${zoneLabel(iso)}`

/** Parts of a local YYYY-MM-DD date for the date strip, read in UTC so the day never shifts. */
export function dayParts(localDate: string) {
  const date = new Date(`${localDate}T12:00:00Z`)
  const part = (options: Intl.DateTimeFormatOptions) => formatter(options, 'UTC').format(date)
  return {
    weekday: part({ weekday: 'short' }),
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }),
    long: part({ weekday: 'long', day: 'numeric', month: 'long' }),
  }
}

/** Morning, afternoon or evening for grouping times. */
export function partOfDay(iso: string): 'Morning' | 'Afternoon' | 'Evening' {
  const hour = Number(formatter({ hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso)))
  return hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening'
}

/** "in 2 days", "in 3 h 20 min", "in 4 min 05 s" until a moment; null once it has passed. */
export function countdown(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now
  if (ms <= 0) return null
  const minutes = Math.floor(ms / 60_000)
  const days = Math.floor(minutes / 1440)
  if (days >= 2) return `in ${days} days`
  const hours = Math.floor(minutes / 60)
  if (hours >= 1) return `in ${hours} h ${String(minutes % 60).padStart(2, '0')} min`
  const seconds = Math.floor(ms / 1000) % 60
  return `in ${minutes} min ${String(seconds).padStart(2, '0')} s`
}
