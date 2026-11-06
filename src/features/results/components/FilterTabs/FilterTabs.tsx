import { motion } from 'motion/react'
import { transitions } from '@/lib/motion'
import styles from './FilterTabs.module.css'

interface FilterTabsProps<T extends string> {
  options: readonly { value: T; label: string; count?: number }[]
  value: T
  onChange: (value: T) => void
  label: string
}

/** Pill filter (G22 phase tabs): the active pill glides between options. */
export function FilterTabs<T extends string>({ options, value, onChange, label }: FilterTabsProps<T>) {
  return (
    <div className={styles.track} role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            className={styles.tab}
            data-active={active || undefined}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
          >
            {active && <motion.span layoutId={`filter-${label}`} className={styles.pill} transition={transitions.quick} />}
            <span className={styles.label}>{option.label}</span>
            {option.count !== undefined && <span className={styles.count}>{option.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
