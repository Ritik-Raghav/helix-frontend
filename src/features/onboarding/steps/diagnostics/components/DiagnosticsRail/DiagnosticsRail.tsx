import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { fadeUp, transitions } from '@/lib/motion'
import { DIAGNOSTIC_STEPS, type DiagnosticStepId } from '../../config/subSteps'
import styles from './DiagnosticsRail.module.css'

/** Secondary pill rail for the Diagnostics sub-steps (Blood test / Scan / Ring / Summary). */
export function DiagnosticsRail({ current }: { current: DiagnosticStepId }) {
  return (
    <motion.nav className={styles.wrap} variants={fadeUp} aria-label="Diagnostics">
      <ol className={styles.rail}>
        {DIAGNOSTIC_STEPS.map((step, index) => {
          const active = step.id === current
          return (
            <li key={step.id}>
              <Link
                to={step.path}
                className={styles.item}
                data-active={active || undefined}
                aria-current={active ? 'step' : undefined}
              >
                {active && (
                  <motion.span layoutId="diagnostics-rail-pill" className={styles.pill} transition={transitions.quick} />
                )}
                <span className={styles.number}>{index + 1}.</span>
                <span className={styles.label}>{step.label}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </motion.nav>
  )
}
