import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { fadeUp, stagger } from '@/lib/motion'
import type { CollectionMethod } from '@/features/onboarding/steps/diagnostics/model/types'
import type { TimelineStep } from '../../model/types'
import styles from './TrackingTimeline.module.css'

const dateTime = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** What is happening while each step is the current one. */
const CURRENT_TEXT: Record<string, string> = {
  kit_dispatched: 'Your kit is being prepared for dispatch.',
  kit_delivered: 'Your kit is on its way to you.',
  collection_booked: 'The laboratory will contact you to arrange your visit.',
  sample_collected: 'Take your sample when you are ready, following the instructions in your kit, then post it back.',
  lab_received: 'Your sample is on its way to the laboratory.',
  analysing: 'The laboratory has your sample and will analyse it shortly.',
  result_received: 'The laboratory is analysing your sample.',
}

const HOME_VISIT_TEXT: Record<string, string> = {
  sample_collected: 'Your phlebotomist will collect your sample at your appointment.',
}

interface TrackingTimelineProps {
  steps: TimelineStep[]
  /** Blood tests: how the sample is taken (changes the wording). */
  collection?: CollectionMethod
  /** What is happening while each step is current, when it differs from the blood test wording. */
  currentText?: Record<string, string>
}

/** Vertical timeline (PRD §12.1): teal ticks for done, a gold ring for the current step. */
export function TrackingTimeline({ steps, collection = 'self', currentText = CURRENT_TEXT }: TrackingTimelineProps) {
  return (
    <motion.ol className={styles.timeline} variants={stagger(0.06, 0.15)}>
      {steps.map((step, index) => {
        const text =
          step.state === 'current'
            ? ((collection === 'home_visit' && HOME_VISIT_TEXT[step.status]) || currentText[step.status])
            : null
        return (
          <motion.li key={step.status} className={styles.step} data-state={step.state} variants={fadeUp}>
            <span className={styles.marker} aria-hidden>
              {step.state === 'done' ? <Check size={14} strokeWidth={2.6} /> : index + 1}
            </span>
            <div className={styles.body}>
              <p className={styles.label}>{step.label}</p>
              <p className={styles.meta}>
                {step.state === 'done'
                  ? step.at
                    ? dateTime.format(new Date(step.at))
                    : 'Completed'
                  : step.state === 'current'
                    ? 'In progress'
                    : 'Pending'}
              </p>
              {text && <p className={styles.text}>{text}</p>}
            </div>
          </motion.li>
        )
      })}
    </motion.ol>
  )
}
