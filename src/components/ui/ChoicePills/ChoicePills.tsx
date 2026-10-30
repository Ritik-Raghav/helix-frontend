import { Check } from 'lucide-react'
import { cx } from '@/lib/cx'
import styles from './ChoicePills.module.css'

export interface PillOption<T extends string | boolean> {
  value: T
  label: string
}

interface ChoicePillsProps<T extends string | boolean> {
  name: string
  options: readonly PillOption<T>[]
  value: T | null
  onChange: (value: T) => void
  /** id of the element that labels the group (the question text). */
  labelledBy: string
  describedBy?: string
  invalid?: boolean
  className?: string
}

/** Single choice shown as pills. Native radios keep arrow-key navigation. */
export function ChoicePills<T extends string | boolean>({
  name,
  options,
  value,
  onChange,
  labelledBy,
  describedBy,
  invalid,
  className,
}: ChoicePillsProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={cx(styles.group, className)}
    >
      {options.map((option) => {
        const checked = value === option.value
        return (
          <label key={String(option.value)} className={styles.pill} data-checked={checked || undefined}>
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={checked}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.tick} aria-hidden>
              <Check size={13} strokeWidth={2.5} />
            </span>
            {option.label}
          </label>
        )
      })}
    </div>
  )
}
