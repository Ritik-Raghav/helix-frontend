import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import styles from './DashboardSkeleton.module.css'

/** Shaped like the greeting, hero and status cards while the dashboard loads. */
export function DashboardSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Loading your dashboard">
      <div className={styles.header}>
        <Skeleton width="10rem" height="0.75rem" />
        <Skeleton width="min(26rem, 80%)" height="2.75rem" radius="md" />
        <Skeleton width="min(32rem, 90%)" height="1rem" />
      </div>
      <div className={styles.hero}>
        <Skeleton height="22rem" radius="lg" />
        <Skeleton height="22rem" radius="lg" />
      </div>
      <div className={styles.cards}>
        <Skeleton height="15rem" radius="lg" />
        <Skeleton height="15rem" radius="lg" />
        <Skeleton height="15rem" radius="lg" />
      </div>
    </div>
  )
}
