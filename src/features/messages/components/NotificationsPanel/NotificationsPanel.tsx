import { BellRing, CheckCheck, RotateCcw } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { useNotifications } from '../../hooks/useNotifications'
import { NotificationList } from '../NotificationList/NotificationList'
import styles from './NotificationsPanel.module.css'

/** G46 Notifications tab: results, appointments, deliveries, ring and billing updates. */
export function NotificationsPanel() {
  const { state, retry, markRead, markAll, acknowledge, actionError } = useNotifications()

  if (state.status === 'loading') {
    return (
      <div className={styles.panel} aria-busy="true" aria-label="Loading your notifications">
        <Skeleton width="6rem" height="0.75rem" />
        <Skeleton height="14rem" radius="lg" />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <Reveal className={styles.panel}>
        <Alert tone="error">{state.message}</Alert>
        <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
          Try again
        </Button>
      </Reveal>
    )
  }

  const { notifications, unread } = state.data
  const canMarkAll = notifications.some((item) => !item.readAt && !item.requiresAck)

  if (!notifications.length) {
    return (
      <Card tone="ivory" className={styles.empty}>
        <BellRing size={22} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden />
        <p className={styles.emptyTitle}>You're all caught up</p>
        <p className={styles.emptyText}>
          Updates about your results, appointments, deliveries, monitoring ring and billing will appear here.
        </p>
      </Card>
    )
  }

  return (
    <Reveal className={styles.panel}>
      <div className={styles.toolbar}>
        <p className={styles.summary}>{unread ? `${unread} unread` : 'All read'}</p>
        {canMarkAll && (
          <Button variant="ghost" size="sm" onClick={() => void markAll()} iconStart={<CheckCheck size={15} aria-hidden />}>
            Mark all as read
          </Button>
        )}
      </div>
      <Collapse show={Boolean(actionError)}>
        <Alert tone="error">{actionError}</Alert>
      </Collapse>
      <NotificationList notifications={notifications} onOpen={markRead} onAcknowledge={(item) => void acknowledge(item)} />
    </Reveal>
  )
}
