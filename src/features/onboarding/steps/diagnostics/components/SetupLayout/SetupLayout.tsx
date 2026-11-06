import type { ReactNode } from 'react'
import styles from './SetupLayout.module.css'

interface SetupLayoutProps {
  /** Full-width card describing what is included. */
  overview: ReactNode
  /** Journey and optional detail, beside the form on desktop. */
  main: ReactNode
  /** The form panel; disabled as a whole once the order has left draft. */
  aside: ReactNode
  asideLabel: string
  locked?: boolean
}

/** Diagnostics sub-step grid: overview across the top, details beside a sticky form panel from 1024px. */
export function SetupLayout({ overview, main, aside, asideLabel, locked = false }: SetupLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.overview}>{overview}</div>
      <div className={styles.main}>{main}</div>
      <fieldset className={styles.aside} disabled={locked}>
        <legend className="sr-only">{asideLabel}</legend>
        {aside}
      </fieldset>
    </div>
  )
}
