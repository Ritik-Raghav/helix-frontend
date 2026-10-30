import { LayoutGroup } from 'motion/react'
import { StepperCompact } from './StepperCompact'
import { StepperRail } from './StepperRail'
import type { StepperProps } from './types'
import styles from './Stepper.module.css'

/**
 * Progress through a multi-step journey.
 * Renders a full rail from 768px and a compact summary below that; CSS decides which shows.
 */
export function Stepper({ ariaLabel = 'Progress', ...props }: StepperProps) {
  return (
    <nav aria-label={ariaLabel} className={styles.stepper}>
      <LayoutGroup id="stepper">
        <div className={styles.railView}>
          <StepperRail {...props} />
        </div>
      </LayoutGroup>
      <div className={styles.compactView}>
        <StepperCompact {...props} />
      </div>
    </nav>
  )
}
