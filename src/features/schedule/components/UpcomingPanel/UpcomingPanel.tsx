import type { ScheduleItem } from '../../model/types'
import { EventCard } from '../EventCard/EventCard'
import styles from './UpcomingPanel.module.css'

/** Beside the week and month views on desktop: the next few things, wherever they fall. */
export function UpcomingPanel({ items, now, back }: { items: ScheduleItem[]; now: number; back: string }) {
  return (
    <aside className={styles.panel} aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className={styles.title}>
        Upcoming
      </h2>
      {items.length ? (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id}>
              <EventCard item={item} now={now} back={back} compact />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.none}>Nothing in the next four weeks.</p>
      )}
    </aside>
  )
}
