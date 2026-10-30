import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './Chip.module.css'

export type ChipTone = 'sage' | 'rose' | 'glass' | 'gold'

interface ChipProps {
  tone?: ChipTone
  /** Shows a small leading dot in the tone's accent colour. */
  dot?: boolean
  /** Gently pulses the dot to signal something live. */
  pulse?: boolean
  children: ReactNode
  className?: string
}

export function Chip({ tone = 'glass', dot = false, pulse = false, children, className }: ChipProps) {
  return (
    <span className={cx(styles.chip, styles[tone], className)}>
      {dot && <span className={cx(styles.dot, pulse && styles.pulse)} aria-hidden />}
      {children}
    </span>
  )
}
