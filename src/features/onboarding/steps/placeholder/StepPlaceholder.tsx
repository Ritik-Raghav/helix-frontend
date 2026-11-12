import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { Hourglass } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import { stagger } from '@/lib/motion'
import { ONBOARDING_STEPS } from '../../config/steps'
import { StepIntro } from '../../components/StepIntro/StepIntro'
import styles from './StepPlaceholder.module.css'

/** Temporary stand-in for onboarding steps that haven't been built yet. */
export function StepPlaceholder() {
  const { pathname } = useLocation()
  const step = ONBOARDING_STEPS.find((s) => pathname.startsWith(s.path)) ?? ONBOARDING_STEPS[0]

  return (
    <motion.div className={styles.step} variants={stagger(0.12, 0.1)} initial="hidden" animate="visible">
      <title>{`${step.label} · HELIXA`}</title>
      <StepIntro stepId={step.id} title={step.label} description="This step is being prepared." />
      <Card tone="ivory" className={styles.card}>
        <Hourglass size={20} strokeWidth={1.5} className={styles.icon} aria-hidden />
        <p>We're putting the finishing touches to this part of your journey.</p>
      </Card>
    </motion.div>
  )
}
