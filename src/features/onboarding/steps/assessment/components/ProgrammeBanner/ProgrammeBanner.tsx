import { ShieldCheck } from 'lucide-react'
import styles from './ProgrammeBanner.module.css'

/** PRD G06-B: one confidential assessment feeds both programmes (BR-13). */
export function ProgrammeBanner() {
  return (
    <div className={styles.banner}>
      <span className={styles.icon} aria-hidden>
        <ShieldCheck size={18} strokeWidth={1.7} />
      </span>
      <div>
        <p className={styles.title}>One confidential assessment for Cellular Advantage™ and Sacred Vitality™.</p>
        <p className={styles.text}>Your answers are seen only by your authorised HELIXA professionals.</p>
      </div>
    </div>
  )
}
