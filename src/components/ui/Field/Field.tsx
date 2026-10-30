import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { cx } from '@/lib/cx'
import styles from './Field.module.css'

export interface FieldMessageProps {
  error?: string
  /** Positive confirmation shown when there is no error, e.g. "Passwords match". */
  success?: string
}

interface FieldProps extends FieldMessageProps {
  label: string
  htmlFor: string
  /** Rendered on the label row, right-aligned (e.g. "Forgot password?"). */
  labelAction?: ReactNode
  messageId: string
  className?: string
  children: ReactNode
}

/** Label, control and animated message: the shell shared by every form input. */
export function Field({ label, htmlFor, labelAction, error, success, messageId, className, children }: FieldProps) {
  return (
    <div className={cx(styles.field, className)}>
      <div className={styles.labelRow}>
        <label htmlFor={htmlFor} className={styles.label}>
          {label}
        </label>
        {labelAction}
      </div>

      {children}

      <Collapse show={Boolean(error)}>
        <p id={messageId} className={cx(styles.message, styles.error)} role="alert">
          <CircleAlert size={14} aria-hidden />
          {error}
        </p>
      </Collapse>
      <Collapse show={!error && Boolean(success)}>
        <p id={messageId} className={cx(styles.message, styles.success)}>
          <CircleCheck size={14} aria-hidden />
          {success}
        </p>
      </Collapse>
    </div>
  )
}
