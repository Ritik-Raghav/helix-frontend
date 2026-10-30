import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { cx } from '@/lib/cx'
import styles from './Checkbox.module.css'

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  invalid?: boolean
  ref?: Ref<HTMLInputElement>
}

/** Native checkbox (keeps keyboard and form behaviour) with a bespoke box. */
export function Checkbox({ label, invalid = false, id, className, ref, ...inputProps }: CheckboxProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <label htmlFor={inputId} className={cx(styles.checkbox, className)}>
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className={styles.input}
        aria-invalid={invalid || undefined}
        {...inputProps}
      />
      <span className={styles.box} aria-hidden>
        <svg viewBox="0 0 24 24" className={styles.tick}>
          <path d="M5 12.5l4.2 4.2L19 7" />
        </svg>
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  )
}
