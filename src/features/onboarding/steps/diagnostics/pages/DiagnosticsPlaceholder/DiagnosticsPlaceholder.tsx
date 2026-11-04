import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { Hourglass } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../../../components/StepIntro/StepIntro'
import { DiagnosticsRail } from '../../components/DiagnosticsRail/DiagnosticsRail'
import { DIAGNOSTIC_STEPS } from '../../config/subSteps'
import styles from './DiagnosticsPlaceholder.module.css'

/** Temporary stand-in for Diagnostics sub-steps not built yet (scan, ring, summary). */
export function DiagnosticsPlaceholder() {
  const { pathname } = useLocation()
  const step = DIAGNOSTIC_STEPS.find((s) => pathname.startsWith(s.path)) ?? DIAGNOSTIC_STEPS[1]

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>{`${step.label} · HELIX`}</title>
      <StepIntro stepId="diagnostics" title={step.label} description="This part of your setup is being prepared." />
      <DiagnosticsRail current={step.id} />
      <Card tone="ivory" className={styles.card}>
        <Hourglass size={20} strokeWidth={1.5} className={styles.icon} aria-hidden />
        <p>We're putting the finishing touches to this part of your journey.</p>
      </Card>
    </motion.div>
  )
}
