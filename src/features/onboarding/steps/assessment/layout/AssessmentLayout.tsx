import { Outlet, useMatch } from 'react-router-dom'
import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../../components/StepIntro/StepIntro'
import { AssessmentSidebar } from '../components/AssessmentSidebar/AssessmentSidebar'
import { AssessmentSkeleton } from '../components/AssessmentSkeleton/AssessmentSkeleton'
import { ProgrammeBanner } from '../components/ProgrammeBanner/ProgrammeBanner'
import { AssessmentProvider } from '../context/AssessmentProvider'
import { useAssessmentLoader } from '../hooks/useAssessmentLoader'
import styles from './AssessmentLayout.module.css'

/** G06: persistent frame for every assessment section (sidebar stays while sections change). */
export function AssessmentLayout() {
  const { state, retry } = useAssessmentLoader()
  const confirmation = useMatch(ROUTES.onboarding.assessmentSubmitted) !== null

  return (
    <motion.div
      className={styles.assessment}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      {!confirmation && (
        <StepIntro
          stepId="assessment"
          title="Your health assessment"
          description="One confidential assessment for both programmes. It takes about 15–20 minutes, and you can save and return at any time."
        />
      )}

      {state.status === 'loading' && <AssessmentSkeleton />}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && (
        <AssessmentProvider initial={state.data}>
          {confirmation ? (
            <Outlet />
          ) : (
            <div className={styles.layout}>
              <Reveal className={styles.side}>
                <AssessmentSidebar />
              </Reveal>
              <div className={styles.main}>
                <Reveal>
                  <ProgrammeBanner />
                </Reveal>
                <Outlet />
              </div>
            </div>
          )}
        </AssessmentProvider>
      )}
    </motion.div>
  )
}
