import { motion } from 'motion/react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, Droplet, RotateCcw } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { bloodTestCopy } from '@/features/dashboard/model/statusCopy'
import { PreparationNotes } from '@/features/onboarding/steps/diagnostics/components/PreparationNotes/PreparationNotes'
import { fadeUp, stagger } from '@/lib/motion'
import { BloodTestDetails } from '../../components/BloodTestDetails/BloodTestDetails'
import { TrackingTimeline } from '../../components/TrackingTimeline/TrackingTimeline'
import { useBloodTestTracking } from '../../hooks/useBloodTestTracking'
import type { BloodTestTracking } from '../../model/types'
import styles from './BloodTestTrackingPage.module.css'

function BackLink() {
  return (
    <ButtonLink to={ROUTES.dashboard} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
      Home
    </ButtonLink>
  )
}

function Tracking({ data, onConfirmReceipt, confirming, actionError }: {
  data: BloodTestTracking
  onConfirmReceipt: () => void
  confirming: boolean
  actionError: string | null
}) {
  const copy = bloodTestCopy(data.order)
  // Preparation advice only matters until the sample has been taken.
  const sampleTaken = data.timeline.some((step) => step.status === 'sample_collected' && step.state === 'done')

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Blood test · HELIXA</title>

      <Reveal>
        <BackLink />
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.p className={styles.eyebrow} variants={fadeUp}>
          <Droplet size={14} strokeWidth={1.8} aria-hidden />
          Blood test
        </motion.p>
        <motion.div className={styles.titleRow} variants={fadeUp}>
          <h1 className={styles.title}>{data.order.panelName}</h1>
          <Chip tone={copy.tone} dot>
            {copy.chip}
          </Chip>
        </motion.div>
        <motion.p className={styles.lead} variants={fadeUp}>
          {copy.text}
        </motion.p>
      </motion.header>

      {!data.lab.reachable && (
        <Reveal>
          <Alert tone="info">
            We couldn't reach the laboratory just now, so this may not show the very latest update.
          </Alert>
        </Reveal>
      )}
      {data.actionRequired && (
        <Reveal>
          <Alert tone="error">
            {data.appointment?.status === 'cancelled'
              ? 'Your collection appointment was cancelled. The HELIXA team will be in touch to rebook it, or you can contact the Concierge Desk.'
              : 'The laboratory needs something from you before your test can continue. The HELIXA team will be in touch, or you can contact the Concierge Desk.'}
          </Alert>
        </Reveal>
      )}

      <div className={styles.layout}>
        <div className={styles.aside}>
          <BloodTestDetails data={data} onConfirmReceipt={onConfirmReceipt} confirming={confirming} />
          <Collapse show={Boolean(actionError)}>
            <Alert tone="error">{actionError}</Alert>
          </Collapse>
        </div>
        <div className={styles.main}>
          <Card accent className={styles.timelineCard} aria-labelledby="progress-title">
            <h2 id="progress-title" className={styles.cardTitle}>
              Progress
            </h2>
            <TrackingTimeline steps={data.timeline} collection={data.collection} />
          </Card>
          {!sampleTaken && <PreparationNotes notes={data.preparation} medicalGuidance={data.medicalGuidance} />}
        </div>
      </div>
    </motion.div>
  )
}

/** G16: where the guest's blood test has reached, from order to results. */
export function BloodTestTrackingPage() {
  const { orderId = '' } = useParams()
  const { state, retry, confirmReceipt, confirming, actionError } = useBloodTestTracking(orderId)

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading your blood test">
        <Skeleton width="5rem" height="2.25rem" radius="pill" />
        <Skeleton width="min(28rem, 85%)" height="2.75rem" radius="md" />
        <div className={styles.layout}>
          <Skeleton height="30rem" radius="lg" />
          <Skeleton height="22rem" radius="lg" />
        </div>
      </div>
    )
  }

  if (state.status === 'not-found' || state.status === 'error') {
    return (
      <div className={styles.page}>
        <BackLink />
        <Reveal className={styles.error}>
          <Alert tone="error">
            {state.status === 'not-found' ? "We couldn't find that blood test." : state.message}
          </Alert>
          {state.status === 'error' && (
            <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
              Try again
            </Button>
          )}
        </Reveal>
      </div>
    )
  }

  return (
    <Tracking
      data={state.data}
      onConfirmReceipt={() => void confirmReceipt()}
      confirming={confirming}
      actionError={actionError}
    />
  )
}
