import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../../../components/StepIntro/StepIntro'
import { useOnboardingProgress } from '../../../../progress/useOnboardingProgress'
import { SetupSkeleton } from '../../components/SetupSkeleton/SetupSkeleton'
import { DiagnosticsRail } from '../../components/DiagnosticsRail/DiagnosticsRail'
import { RingOrderForm } from '../../components/RingOrderForm/RingOrderForm'
import { useRingSetup } from '../../hooks/useRingSetup'
import styles from './RingPage.module.css'

/** G09: monitoring ring size and delivery (Diagnostics sub-step 2). */
export function RingPage() {
  const { state, retry } = useRingSetup()
  const { guest } = useOnboardingProgress()
  const inclusion = guest?.route === 'non-voyage' ? 'membership' : 'package'

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>Your monitoring ring · HELIXA</title>

      <StepIntro
        stepId="diagnostics"
        title="Your monitoring ring"
        description={`Included in your HELIXA ${inclusion}. Choose your size and where we should deliver it, and the HELIXA team will send it to you.`}
      />
      <DiagnosticsRail current="ring" />

      {state.status === 'loading' && <SetupSkeleton />}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && <RingOrderForm setup={state.data} inclusion={inclusion} />}
    </motion.div>
  )
}
