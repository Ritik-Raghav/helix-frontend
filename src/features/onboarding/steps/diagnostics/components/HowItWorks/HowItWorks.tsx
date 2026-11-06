import { motion } from 'motion/react'
import { fadeUp, stagger } from '@/lib/motion'
import type { JourneyStep } from '../../model/content'
import styles from './HowItWorks.module.css'

/** Numbered journey, e.g. from kit to reviewed results. */
export function HowItWorks({ steps }: { steps: readonly JourneyStep[] }) {
  return (
    <motion.section className={styles.section} variants={fadeUp} aria-labelledby="how-it-works-title">
      <h2 id="how-it-works-title" className={styles.title}>
        How it works
      </h2>
      <motion.ol className={styles.steps} variants={stagger(0.06)}>
        {steps.map(({ icon: Icon, title, text }, index) => (
          <motion.li key={title} className={styles.step} variants={fadeUp}>
            <span className={styles.icon} aria-hidden>
              <Icon size={17} strokeWidth={1.6} />
            </span>
            <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.stepTitle}>{title}</span>
            <span className={styles.stepText}>{text}</span>
          </motion.li>
        ))}
      </motion.ol>
    </motion.section>
  )
}
