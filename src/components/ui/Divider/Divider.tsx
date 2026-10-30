import { cx } from '@/lib/cx'
import styles from './Divider.module.css'

interface DividerProps {
  label?: string
  className?: string
}

export function Divider({ label, className }: DividerProps) {
  if (!label) return <hr className={cx(styles.line, className)} />

  return (
    <div className={cx(styles.labelled, className)} role="separator" aria-label={label}>
      <span aria-hidden>{label}</span>
    </div>
  )
}
