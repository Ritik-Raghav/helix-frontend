import { AnimatePresence, motion } from 'motion/react'
import { Phone, TriangleAlert } from 'lucide-react'
import { collapse } from '@/lib/motion'
import type { UrgentSafetyRule } from '../../model/types'
import styles from './UrgentSafetyNotice.module.css'

/** Urgent-care guidance shown the moment an answer meets a safety rule (BR-21). Serious, never alarmist. */
export function UrgentSafetyNotice({ rules }: { rules: readonly UrgentSafetyRule[] }) {
  return (
    <AnimatePresence initial={false}>
      {rules.map((rule) => (
        <motion.div
          key={rule.id}
          variants={collapse}
          initial="hidden"
          animate="visible"
          exit="hidden"
          style={{ overflow: 'hidden' }}
        >
          <div className={styles.notice} role="alert">
            <span className={styles.icon} aria-hidden>
              <TriangleAlert size={18} strokeWidth={1.8} />
            </span>
            <div className={styles.body}>
              <p className={styles.title}>{rule.title}</p>
              <p className={styles.message}>{rule.message}</p>
              <p className={styles.call}>
                <Phone size={13} strokeWidth={2} aria-hidden />
                Emergency: 999 (UK) · 112 (EU)
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  )
}
