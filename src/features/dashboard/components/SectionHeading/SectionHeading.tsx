import { motion } from 'motion/react'
import { drawLine, fadeUp } from '@/lib/motion'
import styles from './SectionHeading.module.css'

/** Serif section title with a short gold hairline, e.g. "Your diagnostics". */
export function SectionHeading({ id, title, hint }: { id: string; title: string; hint?: string }) {
  return (
    <motion.div className={styles.heading} variants={fadeUp}>
      <div className={styles.row}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        <motion.span className={styles.rule} variants={drawLine} aria-hidden />
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
    </motion.div>
  )
}
