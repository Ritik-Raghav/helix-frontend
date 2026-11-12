import { cx } from '@/lib/cx'
import styles from './brand.module.css'

interface HelixaEmblemProps {
  className?: string
}

/** Circular HELIXA monogram: two intertwined strands meeting at a gold point. */
export function HelixaEmblem({ className }: HelixaEmblemProps) {
  return (
    <span className={cx(styles.emblem, className)} aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
        <path d="M7 4c5 4 5 12 10 16M17 4c-5 4-5 12-10 16" />
        <circle cx="12" cy="12" r="2" fill="var(--color-gold)" stroke="none" />
      </svg>
    </span>
  )
}
