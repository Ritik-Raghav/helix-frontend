import type { CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'
import { connectorFill, type StepperProps } from './types'
import styles from './Stepper.module.css'

/** Condensed stepper for phones: current step, what's next, and segment bars. */
export function StepperCompact({ steps, currentProgress }: StepperProps) {
  const currentIndex = Math.max(
    0,
    steps.findIndex((step) => step.status === 'current'),
  )
  const current = steps[currentIndex]
  const next = steps[currentIndex + 1]

  return (
    <div className={styles.compact}>
      <div className={styles.compactHeader}>
        <div className={styles.compactCurrent}>
          <span className={styles.compactCount}>
            Step {currentIndex + 1} of {steps.length}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={current?.id}
              className={styles.compactLabel}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              aria-current="step"
            >
              {current?.label}
            </motion.span>
          </AnimatePresence>
        </div>
        {next && (
          <span className={styles.compactNext}>
            Next <span aria-hidden>·</span> {next.label}
          </span>
        )}
      </div>

      <ol className={styles.segments} style={{ '--segment-count': steps.length } as CSSProperties}>
        {steps.map((step, index) => {
          // A segment is full when its step is done, partial while in progress.
          const fill = step.status === 'complete' ? 1 : step.status === 'current' ? Math.max(0.12, connectorFill(steps, index, currentProgress)) : 0
          return (
            <li key={step.id} className={styles.segment} data-status={step.status}>
              <span className="sr-only">
                {step.label} ({step.status === 'complete' ? 'completed' : step.status === 'current' ? 'current step' : 'not started'})
              </span>
              <motion.span
                className={styles.segmentFill}
                initial={false}
                animate={{ scaleX: fill }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
                aria-hidden
              />
            </li>
          )
        })}
      </ol>
    </div>
  )
}
