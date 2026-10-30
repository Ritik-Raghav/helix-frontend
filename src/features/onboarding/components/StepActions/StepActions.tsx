import type { ReactNode } from 'react'
import { Lock } from 'lucide-react'
import styles from './StepActions.module.css'

interface StepActionsProps {
  /** Secondary actions on the left (e.g. "Back"); defaults to the privacy note. */
  start?: ReactNode
  /** Primary action(s) on the right. */
  children: ReactNode
}

/** Footer row for an onboarding form: reassurance or back link + primary action. */
export function StepActions({ start, children }: StepActionsProps) {
  return (
    <div className={styles.actions}>
      <div className={styles.start}>
        {start ?? (
          <p className={styles.note}>
            <Lock size={13} strokeWidth={2} aria-hidden />
            Your information is encrypted and confidential.
          </p>
        )}
      </div>
      <div className={styles.end}>{children}</div>
    </div>
  )
}
