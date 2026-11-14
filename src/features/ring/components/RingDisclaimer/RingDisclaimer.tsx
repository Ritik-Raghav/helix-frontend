import { Info } from 'lucide-react'
import styles from './RingDisclaimer.module.css'

/** BR-11: shown wherever ring data appears. */
export function RingDisclaimer() {
  return (
    <p className={styles.note}>
      <Info size={14} strokeWidth={1.8} aria-hidden />
      Ring information supports personal monitoring and professional assessment. It does not automatically diagnose a
      condition, change treatment or provide emergency monitoring.
    </p>
  )
}
