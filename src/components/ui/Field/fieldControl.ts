import type { FieldMessageProps } from './Field'
import styles from './Field.module.css'

/** Shared visual style for text-like controls (input, select). */
export const controlClassName = styles.control

/** ARIA wiring for a control rendered inside `Field`. */
export function controlAria(messageId: string, { error, success }: FieldMessageProps) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || success ? messageId : undefined,
  } as const
}
