import { cx } from '@/lib/cx'
import styles from './brand.module.css'
import { MONOGRAM_PATH, MONOGRAM_TRANSFORM } from './monogram'

interface HelixaEmblemProps {
  className?: string
}

/** Circular HELIXA monogram: Cormorant's "H", drawn as an outline and centred in a gold ring. */
export function HelixaEmblem({ className }: HelixaEmblemProps) {
  return (
    <span className={cx(styles.emblem, className)} aria-hidden>
      <svg viewBox="0 0 100 100">
        <path transform={MONOGRAM_TRANSFORM} d={MONOGRAM_PATH} fill="currentColor" />
      </svg>
    </span>
  )
}
