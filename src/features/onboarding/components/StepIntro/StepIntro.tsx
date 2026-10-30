import { motion } from 'motion/react'
import { Chip } from '@/components/ui/Chip/Chip'
import { fadeUp, stagger } from '@/lib/motion'
import { getStepIndex, ONBOARDING_STEPS, type OnboardingStepId } from '../../config/steps'
import styles from './StepIntro.module.css'

interface StepIntroProps {
  stepId: OnboardingStepId
  title: string
  description?: string
}

/** Centred heading shared by every onboarding step: chip, serif title, subtitle. */
export function StepIntro({ stepId, title, description }: StepIntroProps) {
  const index = getStepIndex(stepId)
  const number = String(index + 1).padStart(2, '0')

  return (
    <motion.header className={styles.intro} variants={stagger(0.08)}>
      <motion.div variants={fadeUp} className={styles.chip}>
        <Chip tone="gold" dot>
          Step {number} · {ONBOARDING_STEPS[index].label}
        </Chip>
      </motion.div>
      <motion.h1 className={styles.title} variants={fadeUp}>
        {title}
      </motion.h1>
      {description && (
        <motion.p className={styles.description} variants={fadeUp}>
          {description}
        </motion.p>
      )}
    </motion.header>
  )
}
