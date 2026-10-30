import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import styles from './ConsentSkeleton.module.css'

/** Loading placeholder shaped like the consent card. */
export function ConsentSkeleton() {
  return (
    <div className={styles.layout} role="status" aria-label="Loading consent information">
      <Card accent className={styles.card}>
        <Skeleton width="45%" height="1.75rem" />
        <Skeleton width="60%" height="0.875rem" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={styles.item}>
            <Skeleton width="1.25rem" height="1.25rem" radius="sm" />
            <div className={styles.lines}>
              <Skeleton width="75%" height="0.95rem" />
              <Skeleton width="90%" height="0.8rem" />
            </div>
          </div>
        ))}
      </Card>
      <Card className={styles.aside}>
        <Skeleton width="50%" height="0.75rem" />
        <Skeleton height="3.25rem" radius="md" />
        <Skeleton width="70%" height="0.8rem" />
      </Card>
    </div>
  )
}
