import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../../../components/StepIntro/StepIntro'
import { useOnboardingProgress } from '../../../../progress/useOnboardingProgress'
import { BloodTestForm } from '../../components/BloodTestForm/BloodTestForm'
import { BloodTestSkeleton } from '../../components/BloodTestSkeleton/BloodTestSkeleton'
import { DiagnosticsRail } from '../../components/DiagnosticsRail/DiagnosticsRail'
import { useBloodTestSetup } from '../../hooks/useBloodTestSetup'
import { COLLECTION_COPY } from '../../model/content'
import styles from './BloodTestPage.module.css'

/** G07: blood test setup (Diagnostics sub-step 1). */
export function BloodTestPage() {
  const { state, retry } = useBloodTestSetup()
  const { guest } = useOnboardingProgress()
  const inclusion = guest?.route === 'non-voyage' ? 'membership' : 'package'
  const description =
    state.status === 'ready'
      ? `Included in your HELIX ${inclusion}. ${COLLECTION_COPY[state.data.test.collection].intro}`
      : `Included in your HELIX ${inclusion}.`

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>Your blood test · HELIX</title>

      <StepIntro stepId="diagnostics" title="Your blood test" description={description} />
      <DiagnosticsRail current="blood-test" />

      {state.status === 'loading' && <BloodTestSkeleton />}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && <BloodTestForm setup={state.data} inclusion={inclusion} />}
    </motion.div>
  )
}
