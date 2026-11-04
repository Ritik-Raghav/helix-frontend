import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import styles from './BloodTestSkeleton.module.css'

/** Shaped like the test card and the address form while the laboratory details load. */
export function BloodTestSkeleton() {
  return (
    <div className={styles.layout} aria-busy="true" aria-label="Loading your blood test">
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
