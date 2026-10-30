import { Card } from '@/components/ui/Card/Card'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import styles from './AssessmentSkeleton.module.css'

/** Placeholder shaped like the sidebar and the first questions while the draft loads. */
export function AssessmentSkeleton() {
  return (
    <div className={styles.layout} role="status" aria-label="Loading your health assessment">
      <Card className={styles.side}>
        <div className={styles.summary}>
          <Skeleton width="4rem" height="4rem" radius="pill" />
          <div className={styles.lines}>
            <Skeleton width="60%" height="0.7rem" />
            <Skeleton width="80%" height="1.3rem" />
          </div>
        </div>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} height="2rem" radius="md" />
        ))}
      </Card>
      <div className={styles.main}>
        <Skeleton height="5rem" radius="lg" />
        {[0, 1].map((i) => (
          <Card key={i} className={styles.question}>
            <Skeleton width="55%" height="1.4rem" />
            <Skeleton width="80%" height="2.75rem" radius="pill" />
          </Card>
        ))}
      </div>
    </div>
  )
}
