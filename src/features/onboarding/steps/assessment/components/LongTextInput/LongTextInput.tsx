import { controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import styles from './LongTextInput.module.css'

interface LongTextInputProps {
  id?: string
  value: string
  onChange: (value: string) => void
  maxLength?: number
  placeholder?: string
  labelledBy?: string
  describedBy?: string
  invalid?: boolean
}

/** Multi-line answer with a quiet character counter that warms up near the limit. */
export function LongTextInput({
  id,
  value,
  onChange,
  maxLength,
  placeholder,
  labelledBy,
  describedBy,
  invalid,
}: LongTextInputProps) {
  const nearLimit = maxLength !== undefined && value.length >= maxLength * 0.9

  return (
    <div className={styles.wrapper}>
      <textarea
        id={id}
        className={cx(controlClassName, styles.textarea)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        placeholder={placeholder}
        rows={4}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
      />
      {maxLength !== undefined && (
        <span className={styles.counter} data-near={nearLimit || undefined} aria-hidden>
          {value.length} / {maxLength}
        </span>
      )}
    </div>
  )
}
