import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { Field, type FieldMessageProps } from '@/components/ui/Field/Field'
import { controlAria, controlClassName } from '@/components/ui/Field/fieldControl'
import { cx } from '@/lib/cx'
import styles from './TextField.module.css'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, FieldMessageProps {
  label: string
  /** Rendered on the label row, right-aligned (e.g. "Forgot password?"). */
  labelAction?: ReactNode
  /** Rendered inside the input on the right (icon or control). */
  trailing?: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function TextField({
  label,
  error,
  success,
  labelAction,
  trailing,
  id,
  className,
  ref,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`

  return (
    <Field
      label={label}
      htmlFor={inputId}
      labelAction={labelAction}
      error={error}
      success={success}
      messageId={messageId}
      className={className}
    >
      <div className={styles.control}>
        <input
          ref={ref}
          id={inputId}
          className={cx(controlClassName, trailing ? styles.withTrailing : undefined)}
          {...controlAria(messageId, { error, success })}
          {...inputProps}
        />
        {trailing && <div className={styles.trailing}>{trailing}</div>}
      </div>
    </Field>
  )
}
