import { sameDay, startOfDay, weekdayLong } from '../../model/dates'
import type { ScheduleItem } from '../../model/types'
import { EventCard } from '../EventCard/EventCard'
import styles from './AgendaList.module.css'

interface AgendaListProps {
  items: ScheduleItem[]
  now: number
  back: string
}

/** Items grouped under their day; days without anything are left out. */
export function AgendaList({ items, now, back }: AgendaListProps) {
  const days = new Map<number, ScheduleItem[]>()
  for (const item of items) {
    const key = startOfDay(new Date(item.startsAt)).getTime()
    days.set(key, [...(days.get(key) ?? []), item])
  }
  const today = new Date(now)

  return (
    <div className={styles.agenda}>
      {[...days].map(([key, dayItems]) => {
        const day = new Date(key)
        return (
          <section key={key} className={styles.day} aria-labelledby={`day-${key}`}>
            <h2 id={`day-${key}`} className={styles.heading}>
              {sameDay(day, today) && <span className={styles.today}>Today</span>}
              {weekdayLong(day)}
            </h2>
            <ul className={styles.items}>
              {dayItems.map((item) => (
                <li key={item.id}>
                  <EventCard item={item} now={now} back={back} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
