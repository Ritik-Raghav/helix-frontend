import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'
import { StepCheck } from './StepCheck'
import { connectorFill, type StepperProps, type StepperStep } from './types'
import styles from './Stepper.module.css'

const PILL_TRANSITION = { duration: 0.6, ease: EASE_OUT } as const

function StepNode({ step, number }: { step: StepperStep; number: number }) {
  const content = (
    <>
      {step.status === 'current' && (
        <motion.span layoutId="stepper-active-pill" className={styles.pill} transition={PILL_TRANSITION} />
      )}
      <span className={styles.marker}>{step.status === 'complete' ? <StepCheck /> : number}</span>
      <span className={styles.label}>{step.label}</span>
      {step.status === 'complete' && <span className="sr-only">(completed)</span>}
      {step.status === 'upcoming' && <span className="sr-only">(not started)</span>}
    </>
  )

  if (step.status === 'complete' && step.href) {
    return (
      <Link to={step.href} className={styles.node} data-status={step.status} title={`Review ${step.label}`}>
        {content}
      </Link>
    )
  }

  return (
    <span className={styles.node} data-status={step.status} aria-current={step.status === 'current' ? 'step' : undefined}>
      {content}
    </span>
  )
}

/** Full horizontal stepper for tablet and desktop. */
export function StepperRail({ steps, currentProgress }: StepperProps) {
  return (
    <ol className={styles.rail}>
      {steps.map((step, index) => (
        <li key={step.id} className={styles.item} data-status={step.status}>
          <StepNode step={step} number={index + 1} />
          {index < steps.length - 1 && (
            <span className={styles.connector} aria-hidden>
              <motion.span
                className={styles.connectorFill}
                data-tone={step.status === 'current' ? 'progress' : 'complete'}
                initial={false}
                animate={{ scaleX: connectorFill(steps, index, currentProgress) }}
                transition={{ duration: 0.9, ease: EASE_OUT }}
              />
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}
