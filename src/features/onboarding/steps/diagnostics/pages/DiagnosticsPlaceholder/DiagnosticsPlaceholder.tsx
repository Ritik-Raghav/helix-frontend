import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { ArrowRight, Hourglass } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { Card } from '@/components/ui/Card/Card'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../../../components/StepIntro/StepIntro'
import { DiagnosticsRail } from '../../components/DiagnosticsRail/DiagnosticsRail'
import { DIAGNOSTIC_STEPS } from '../../config/subSteps'
import styles from './DiagnosticsPlaceholder.module.css'

/** Temporary stand-in for Diagnostics sub-steps not built yet (summary). */
export function DiagnosticsPlaceholder() {
  const { pathname } = useLocation()
  const step = DIAGNOSTIC_STEPS.find((s) => pathname.startsWith(s.path)) ?? DIAGNOSTIC_STEPS[DIAGNOSTIC_STEPS.length - 1]

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>{`${step.label} · HELIXA`}</title>
      <StepIntro stepId="diagnostics" title={step.label} description="This part of your setup is being prepared." />
      <DiagnosticsRail current={step.id} />
      <Card tone="ivory" className={styles.card}>
        <Hourglass size={20} strokeWidth={1.5} className={styles.icon} aria-hidden />
        <p>We're putting the finishing touches to this part of your journey.</p>
      </Card>
      {step.id === 'summary' && (
        <Reveal className={styles.actions}>
          <ButtonLink to={ROUTES.onboarding.payment} iconEnd={<ArrowRight size={16} aria-hidden />}>
            Continue to payment
          </ButtonLink>
        </Reveal>
      )}
    </motion.div>
  )
}
