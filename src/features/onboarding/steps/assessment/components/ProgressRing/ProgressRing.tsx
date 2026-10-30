import { motion } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'
import styles from './ProgressRing.module.css'

const RADIUS = 26
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** Circular progress (0–1) with the percentage in the centre. */
export function ProgressRing({ value }: { value: number }) {
  const clamped = Math.min(1, Math.max(0, value))
  return (
    <div className={styles.ring} role="img" aria-label={`${Math.round(clamped * 100)}% complete`}>
      <svg viewBox="0 0 64 64" aria-hidden>
        <circle className={styles.track} cx="32" cy="32" r={RADIUS} />
        <motion.circle
          className={styles.bar}
          cx="32"
          cy="32"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          initial={false}
          animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - clamped) }}
          transition={{ duration: 1, ease: EASE_OUT }}
        />
      </svg>
      <span className={styles.value}>{Math.round(clamped * 100)}%</span>
    </div>
  )
}
