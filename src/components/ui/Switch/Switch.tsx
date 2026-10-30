import type { InputHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'
import styles from './Switch.module.css'

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role'> {
  /** Accessible name when there is no visible <label> pointing at it. */
  'aria-label'?: string
}

/** On/off toggle: a native checkbox exposed as role="switch". */
export function Switch({ className, ...inputProps }: SwitchProps) {
  return (
    <span className={cx(styles.switch, className)}>
      <input type="checkbox" role="switch" className={styles.input} {...inputProps} />
      <span className={styles.track} aria-hidden>
        <span className={styles.thumb} />
      </span>
    </span>
  )
}
