import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cx } from '@/lib/cx'
import styles from './CheckPills.module.css'

export interface CheckOption {
  value: string
  label: string
  /** Selecting it clears the others, and selecting another clears it (e.g. "None of these"). */
  exclusive?: boolean
}

interface CheckPillsProps {
  name: string
  options: readonly CheckOption[]
  value: readonly string[]
  onChange: (value: string[]) => void
  labelledBy: string
  describedBy?: string
  invalid?: boolean
  /** Shows only some options (e.g. a search); ticked options always stay visible. Exclusivity still applies to all. */
  isVisible?: (option: CheckOption) => boolean
  /** Rendered between the options and the exclusive ones (e.g. "Show all"). */
  afterOptions?: ReactNode
}

function toggle(options: readonly CheckOption[], selected: readonly string[], option: CheckOption): string[] {
  if (selected.includes(option.value)) return selected.filter((v) => v !== option.value)
  if (option.exclusive) return [option.value]
  const exclusive = new Set(options.filter((o) => o.exclusive).map((o) => o.value))
  return [...selected.filter((v) => !exclusive.has(v)), option.value]
}

/** Multiple choice as pills with a square check, so it reads differently from single choice. */
export function CheckPills({
  name,
  options,
  value,
  onChange,
  labelledBy,
  describedBy,
  invalid,
  isVisible,
  afterOptions,
}: CheckPillsProps) {
  const shown = (o: CheckOption) => !isVisible || value.includes(o.value) || isVisible(o)
  const regular = options.filter((o) => !o.exclusive && shown(o))
  const exclusive = options.filter((o) => o.exclusive)

  const renderPill = (option: CheckOption) => {
    const checked = value.includes(option.value)
    return (
      <label key={option.value} className={styles.pill} data-checked={checked || undefined}>
        <input
          type="checkbox"
          name={name}
          value={option.value}
          className="sr-only"
          checked={checked}
          onChange={() => onChange(toggle(options, value, option))}
        />
        <span className={styles.box} aria-hidden>
          <Check size={11} strokeWidth={3} />
        </span>
        {option.label}
      </label>
    )
  }

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={styles.group}
      data-invalid={invalid || undefined}
    >
      {regular.length > 0 && <div className={styles.pills}>{regular.map(renderPill)}</div>}
      {afterOptions}
      {exclusive.length > 0 && <div className={cx(styles.pills, styles.exclusive)}>{exclusive.map(renderPill)}</div>}
    </div>
  )
}
