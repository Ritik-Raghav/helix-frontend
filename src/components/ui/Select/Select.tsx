import { useId, type Ref, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { Field, type FieldMessageProps } from '@/components/ui/Field/Field'
import { controlAria, controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldMessageProps {
  label: string
  options: readonly SelectOption[]
  /** Shown as a disabled first option until a value is chosen. */
  placeholder?: string
  ref?: Ref<HTMLSelectElement>
}

/** Native select (best on mobile) styled to match text inputs. */
export function Select({ label, options, placeholder, error, success, id, className, ref, ...selectProps }: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const messageId = `${selectId}-message`

  return (
    <Field label={label} htmlFor={selectId} error={error} success={success} messageId={messageId} className={className}>
      <div className={styles.wrapper}>
        <select
          ref={ref}
          id={selectId}
          className={cx(controlClassName, styles.select)}
          {...controlAria(messageId, { error, success })}
          {...selectProps}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className={styles.chevron} size={16} strokeWidth={1.8} aria-hidden />
      </div>
    </Field>
  )
}
