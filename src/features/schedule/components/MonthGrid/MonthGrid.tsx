import { Link } from 'react-router-dom'
import { cx } from '@/lib/cx'
import { toneOf } from '../../model/categories'
import { addDays, formatTime, sameDay, startOfDay, weekdayShort } from '../../model/dates'
import { isQuiet, itemHref } from '../../model/links'
import type { ScheduleItem } from '../../model/types'
import tone from '../tone/tone.module.css'
import styles from './MonthGrid.module.css'

interface MonthGridProps {
  start: Date
  end: Date
  month: number
  items: ScheduleItem[]
  now: number
  back: string
  onPickDay: (day: Date) => void
}

const SHOWN_PER_DAY = 3

/** Month view (desktop): whole weeks, up to three items per day, then "+n more" which opens that day. */
export function MonthGrid({ start, end, month, items, now, back, onPickDay }: MonthGridProps) {
  const days: Date[] = []
  for (let day = start; day < end; day = addDays(day, 1)) days.push(day)
  const today = startOfDay(new Date(now))

  return (
    <div className={styles.month}>
      {days.slice(0, 7).map((day) => (
        <span key={`h${day.getTime()}`} className={styles.weekday}>
          {weekdayShort(day)}
        </span>
      ))}
      {days.map((day) => {
        const dayItems = items.filter((item) => sameDay(new Date(item.startsAt), day))
        const hidden = dayItems.length - SHOWN_PER_DAY
        return (
          <div key={day.getTime()} className={cx(styles.cell, day.getMonth() !== month && styles.outside)}>
            <button
              type="button"
              className={cx(styles.date, sameDay(day, today) && styles.today)}
              onClick={() => onPickDay(day)}
              aria-label={`Show ${day.toDateString()}`}
            >
              {day.getDate()}
            </button>
            <ul className={styles.items}>
              {dayItems.slice(0, SHOWN_PER_DAY).map((item) => (
                <li key={item.id}>
                  <Link
                    to={itemHref(item, back)}
                    className={cx(styles.item, tone.tone)}
                    data-tone={toneOf(item)}
                    data-muted={isQuiet(item, now) || undefined}
                  >
                    <span className={styles.itemTime}>{formatTime(item.startsAt)}</span>
                    <span className={styles.itemTitle}>{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {hidden > 0 && (
              <button type="button" className={styles.more} onClick={() => onPickDay(day)}>
                +{hidden} more
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
