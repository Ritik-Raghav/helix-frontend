import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, MapPin, RefreshCw, Video } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { cx } from '@/lib/cx'
import { GROUP_LABELS, statusOf, toneOf } from '../../model/categories'
import { formatTime } from '../../model/dates'
import { isQuiet, itemHref } from '../../model/links'
import type { ScheduleItem } from '../../model/types'
import tone from '../tone/tone.module.css'
import styles from './EventCard.module.css'

interface EventCardProps {
  item: ScheduleItem
  now: number
  back: string
  compact?: boolean
}

/** One appointment in a list: colour rule, time, title, where, status, preparation and change marks. */
export function EventCard({ item, now, back, compact = false }: EventCardProps) {
  const status = statusOf(item.status)
  const where = item.group === 'consultation' ? (item.practitionerName ? `Video · ${item.practitionerName}` : 'Video') : item.locationName
  return (
    <Link
      to={itemHref(item, back)}
      className={cx(styles.card, tone.tone, compact && styles.compact)}
      data-tone={toneOf(item)}
      data-muted={isQuiet(item, now) || undefined}
    >
      <span className={styles.time}>
        <span>{formatTime(item.startsAt)}</span>
        {!compact && <span className={styles.end}>{formatTime(item.endsAt)}</span>}
      </span>
      <span className={styles.body}>
        <span className={styles.group}>{GROUP_LABELS[item.group]}</span>
        <span className={styles.title}>{item.title}</span>
        {where && (
          <span className={styles.where}>
            {item.group === 'consultation' ? <Video size={13} aria-hidden /> : <MapPin size={13} aria-hidden />}
            {where}
          </span>
        )}
        <span className={styles.marks}>
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
          {item.changed && (
            <span className={styles.changed}>
              <RefreshCw size={12} aria-hidden /> Changed
            </span>
          )}
          {item.hasPreparation && !isQuiet(item, now) && (
            <span className={styles.prep} title="Preparation needed">
              <ClipboardList size={13} aria-hidden /> Preparation
            </span>
          )}
        </span>
      </span>
      <ArrowRight size={15} className={styles.arrow} aria-hidden />
    </Link>
  )
}
