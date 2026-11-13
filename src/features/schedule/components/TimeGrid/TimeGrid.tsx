import { Link } from 'react-router-dom'
import { cx } from '@/lib/cx'
import { toneOf } from '../../model/categories'
import { addDays, formatTime, minutesIntoDay, sameDay, startOfDay, weekdayShort } from '../../model/dates'
import { placeDay, visibleHours } from '../../model/layout'
import { isQuiet, itemHref } from '../../model/links'
import type { ScheduleItem } from '../../model/types'
import tone from '../tone/tone.module.css'
import styles from './TimeGrid.module.css'

interface TimeGridProps {
  start: Date
  days: number
  items: ScheduleItem[]
  now: number
  back: string
  onPickDay?: (day: Date) => void
}

const HOUR_REM = 3.5

/** Day and week views: hours down the side, one column per day, items placed by time. */
export function TimeGrid({ start, days, items, now, back, onPickDay }: TimeGridProps) {
  const columns = Array.from({ length: days }, (_, index) => {
    const day = addDays(start, index)
    const dayItems = items.filter((item) => {
      const s = new Date(item.startsAt)
      const e = new Date(item.endsAt)
      return s < addDays(day, 1) && e > day
    })
    return { day, placed: placeDay(dayItems, day) }
  })
  const { first, last } = visibleHours(columns.flatMap((column) => column.placed))
  const hours = Array.from({ length: last - first }, (_, index) => first + index)
  const today = startOfDay(new Date(now))
  const nowMinutes = minutesIntoDay(new Date(now))
  const toRem = (minutes: number) => ((minutes - first * 60) / 60) * HOUR_REM

  return (
    <div className={cx(styles.scroller, days > 1 && styles.week)}>
      <div className={styles.grid} style={{ gridTemplateColumns: `3.5rem repeat(${days}, minmax(0, 1fr))` }}>
        <div className={styles.corner} aria-hidden />
        {columns.map(({ day }) => {
          const isToday = sameDay(day, today)
          const label = (
            <>
              <span className={styles.weekday}>{weekdayShort(day)}</span>
              <span className={cx(styles.date, isToday && styles.todayDate)}>{day.getDate()}</span>
            </>
          )
          return onPickDay && days > 1 ? (
            <button key={day.getTime()} type="button" className={styles.dayHead} onClick={() => onPickDay(day)} aria-label={`Show ${day.toDateString()}`}>
              {label}
            </button>
          ) : (
            <div key={day.getTime()} className={styles.dayHead}>
              {label}
            </div>
          )
        })}

        <div className={styles.hours} aria-hidden>
          {hours.map((hour) => (
            <span key={hour} className={styles.hour} style={{ height: `${HOUR_REM}rem` }}>
              {String(hour).padStart(2, '0')}:00
            </span>
          ))}
        </div>

        {columns.map(({ day, placed }) => (
          <div
            key={day.getTime()}
            className={cx(styles.column, sameDay(day, today) && styles.todayColumn)}
            style={{ height: `${hours.length * HOUR_REM}rem`, backgroundSize: `100% ${HOUR_REM}rem` }}
          >
            {sameDay(day, today) && nowMinutes >= first * 60 && nowMinutes <= last * 60 && (
              <span className={styles.nowLine} style={{ top: `${toRem(nowMinutes)}rem` }} aria-hidden />
            )}
            {placed.map(({ item, start: s, end: e, lane, lanes }) => (
              <Link
                key={item.id}
                to={itemHref(item, back)}
                className={cx(styles.event, tone.tone)}
                data-tone={toneOf(item)}
                data-muted={isQuiet(item, now) || undefined}
                style={{
                  top: `${toRem(s)}rem`,
                  height: `max(1.75rem, ${toRem(e) - toRem(s)}rem)`,
                  left: `calc(${(lane / lanes) * 100}% + 2px)`,
                  width: `calc(${100 / lanes}% - 4px)`,
                }}
              >
                <span className={styles.eventTime}>{formatTime(item.startsAt)}</span>
                <span className={styles.eventTitle}>{item.title}</span>
                {item.changed && <span className={styles.changed}>Changed</span>}
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
