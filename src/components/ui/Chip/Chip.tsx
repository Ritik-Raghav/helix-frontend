import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './Chip.module.css'

/** Brand tones, plus status tones (`pending`, `success`, `urgent`, `neutral`) for progress chips. */
export type ChipTone = 'sage' | 'rose' | 'glass' | 'gold' | 'pending' | 'success' | 'urgent' | 'neutral'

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
