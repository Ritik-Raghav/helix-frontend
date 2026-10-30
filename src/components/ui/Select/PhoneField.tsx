import { useId, type InputHTMLAttributes, type Ref, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { Field, type FieldMessageProps } from '@/components/ui/Field/Field'
import { controlAria, controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import type { SelectOption } from './Select'
import styles from './Select.module.css'

interface PhoneFieldProps extends FieldMessageProps {
  label: string
  dialCodeOptions: readonly SelectOption[]
  dialCodeProps: SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> }
  numberProps: InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }
  className?: string
}

/** Country dialling code + local number, presented as one field. */
export function PhoneField({ label, dialCodeOptions, dialCodeProps, numberProps, error, success, className }: PhoneFieldProps) {
  const numberId = useId()
  const messageId = `${numberId}-message`
  const aria = controlAria(messageId, { error, success })

  return (
    <Field label={label} htmlFor={numberId} error={error} success={success} messageId={messageId} className={className}>
      <div className={styles.phone}>
        <div className={cx(styles.wrapper, styles.dialCode)}>
          <select
            aria-label="Country dialling code"
            className={cx(controlClassName, styles.select)}
            {...aria}
            {...dialCodeProps}
          >
            {dialCodeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className={styles.chevron} size={16} strokeWidth={1.8} aria-hidden />
        </div>
        <input
          id={numberId}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          className={controlClassName}
          {...aria}
          {...numberProps}
        />
      </div>
    </Field>
  )
}
