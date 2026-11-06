import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import styles from './SetupSkeleton.module.css'

/** Shaped like the overview card and the form panel while a sub-step loads. */
export function SetupSkeleton() {
  return (
    <div className={styles.layout} aria-busy="true" aria-label="Loading">
      <div className={styles.card}>
        <Skeleton width="40%" height="0.75rem" />
        <Skeleton width="70%" height="2rem" />
        <Skeleton height="0.9rem" />
        <Skeleton width="85%" height="0.9rem" />
        <Skeleton height="11rem" radius="lg" />
      </div>
      <div className={styles.card}>
        <Skeleton width="55%" height="1.5rem" />
        <Skeleton height="3rem" radius="md" />
        <Skeleton height="3rem" radius="md" />
        <Skeleton height="3rem" radius="md" />
        <Skeleton height="6rem" radius="md" />
      </div>
    </div>
  )
}
