import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button/Button'
import { cx } from '@/lib/cx'
import { listTime, notificationGroup, type NotificationGroup } from '../../model/format'
import type { AppNotification } from '../../model/types'
import { CATEGORY_ICONS, CATEGORY_LABELS } from '../../model/visuals'
import styles from './NotificationList.module.css'

const GROUPS: NotificationGroup[] = ['Today', 'This week', 'Earlier']

interface NotificationListProps {
  notifications: AppNotification[]
  onOpen: (item: AppNotification) => void
  onAcknowledge: (item: AppNotification) => void
}

/** Grouped by Today / This week / Earlier. Items that must be acknowledged stay highlighted until they are. */
export function NotificationList({ notifications, onOpen, onAcknowledge }: NotificationListProps) {
  const navigate = useNavigate()

  return (
    <div className={styles.groups}>
      {GROUPS.map((group) => {
        const items = notifications.filter((item) => notificationGroup(item.createdAt) === group)
        if (!items.length) return null
        return (
          <section key={group} className={styles.group} aria-label={group}>
            <h3 className={styles.heading}>{group}</h3>
            <ul className={styles.list}>
              {items.map((item) => {
                const Icon = CATEGORY_ICONS[item.category]
                const needsAck = item.requiresAck && !item.acknowledgedAt
                return (
                  <li key={item.id} className={cx(styles.item, !item.readAt && styles.unread, needsAck && styles.urgent)}>
                    <button
                      type="button"
                      className={styles.row}
                      onClick={() => {
                        onOpen(item)
                        if (item.deepLink.startsWith('/')) navigate(item.deepLink)
                      }}
                    >
                      <span className={styles.icon} aria-hidden>
                        <Icon strokeWidth={1.6} />
                      </span>
                      <span className={styles.text}>
                        <span className={styles.category}>{CATEGORY_LABELS[item.category]}</span>
                        <span className={styles.title}>{item.title}</span>
                        <time className={styles.time} dateTime={item.createdAt}>
                          {listTime(item.createdAt)}
                        </time>
                      </span>
                      {!item.readAt && <span className={styles.dot} aria-label="Unread" />}
                      <ChevronRight size={16} className={styles.chevron} aria-hidden />
                    </button>
                    {needsAck && (
                      <div className={styles.ack}>
                        <p>Please confirm you have read this.</p>
                        <Button size="sm" variant="secondary" onClick={() => onAcknowledge(item)}>
                          I've read this
                        </Button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
