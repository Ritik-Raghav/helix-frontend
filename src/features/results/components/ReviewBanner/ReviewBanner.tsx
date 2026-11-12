import { motion } from 'motion/react'
import { Stethoscope } from 'lucide-react'
import { fadeUp } from '@/lib/motion'
import styles from './ReviewBanner.module.css'

/** G24 summary: originals are visible now; interpretation follows only once approved (BR-03, BR-04). */
export function ReviewBanner() {
  return (
    <motion.section className={styles.banner} variants={fadeUp} role="status">
      <span className={styles.icon} aria-hidden>
        <Stethoscope size={18} strokeWidth={1.6} />
      </span>
      <div>
        <p className={styles.title}>Results received. HELIXA clinical review is in progress.</p>
        <p className={styles.text}>
          You can view your original reports now. Your HELIXA professionals' explanation will appear here once they have
          reviewed them. A consultation may follow.
        </p>
      </div>
    </motion.section>
  )
}
