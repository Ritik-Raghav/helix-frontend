import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../components/StepIntro/StepIntro'
import { ConsentForm } from './components/ConsentForm/ConsentForm'
import { ConsentSkeleton } from './components/ConsentSkeleton/ConsentSkeleton'
import { useConsentSet } from './hooks/useConsentSet'
import styles from './ConsentStep.module.css'

/** G05: consents and notification permissions (onboarding step 3). */
export function ConsentStep() {
  const { state, retry } = useConsentSet()
  const returning = state.status === 'ready' && state.data.accepted.length > 0

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>Your consent · HELIXA</title>

      <StepIntro
        stepId="consent"
        title="Your consent"
        description={
          returning
            ? 'These are the choices you saved. You can review or change them before continuing.'
            : 'Please read and confirm each item. Required items are marked, and nothing is ticked for you.'
        }
      />

      {state.status === 'loading' && <ConsentSkeleton />}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && <ConsentForm set={state.data} />}
    </motion.div>
  )
}
