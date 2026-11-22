import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Droplet, PackageCheck, Pill, RotateCcw, Watch } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import { StepActions } from '../../../../components/StepActions/StepActions'
import { StepIntro } from '../../../../components/StepIntro/StepIntro'
import { useOnboardingProgress } from '../../../../progress/useOnboardingProgress'
import { DiagnosticCard } from '../../components/DiagnosticCard/DiagnosticCard'
import { DiagnosticsRail } from '../../components/DiagnosticsRail/DiagnosticsRail'
import { SetupSkeleton } from '../../components/SetupSkeleton/SetupSkeleton'
import { useDiagnosticsSummary } from '../../hooks/useDiagnosticsSummary'
import type { Checkout } from '../../../payment/api/checkoutApi'
import { RING_NAME } from '../../model/ringContent'
import { addressLine, orderState, visitWindow } from '../../model/summary'
import styles from './SummaryPage.module.css'

function SummaryBody({ checkout, inclusion }: { checkout: Checkout; inclusion: 'package' | 'membership' }) {
  const { bloodTest, ring } = checkout
  const bloodWindow = bloodTest ? visitWindow(bloodTest.preferredWindow, bloodTest.preferredTimeSlot) : null
  const complete = Boolean(bloodTest?.address && ring?.address)

  return (
    <motion.section className={styles.body} variants={stagger(0.08)} aria-labelledby="included-title">
      <Reveal className={styles.sectionHead}>
        <h2 id="included-title" className={styles.sectionTitle}>
          Included in your HELIXA {inclusion}
        </h2>
        <p className={styles.sectionHint}>No separate charge for any of these.</p>
      </Reveal>

      <div className={styles.cards}>
        <DiagnosticCard
          icon={Droplet}
          eyebrow="Blood test"
          title={bloodTest?.panelName ?? 'Your blood test'}
          rows={[
            {
              label: 'Kit sent to',
              value: addressLine(bloodTest?.address ?? null) ?? '',
            },
            ...(bloodWindow ? [{ label: 'Visit window', value: bloodWindow }] : []),
          ]}
          reference={bloodTest?.reference ?? null}
          state={bloodTest?.address ? orderState(bloodTest.status) : null}
          editTo={ROUTES.onboarding.diagnosticsBloodTest}
          missingText="Add where the laboratory should send your kit."
        />
        <DiagnosticCard
          icon={Watch}
          eyebrow="Monitoring ring"
          title={RING_NAME}
          rows={[
            {
              label: 'Size',
              value: ring?.sizingKit ? 'Sizing kit first, then your ring' : `Size ${ring?.size ?? ''}`,
            },
            {
              label: 'Delivered to',
              value: addressLine(ring?.address ?? null) ?? '',
            },
          ]}
          reference={ring?.reference ?? null}
          state={ring?.address ? orderState(ring.status) : null}
          editTo={ROUTES.onboarding.diagnosticsRing}
          missingText="Choose your size and where we should deliver it."
        />
      </div>

      <Reveal className={styles.notes}>
        <p className={styles.note}>
          <PackageCheck size={16} strokeWidth={1.7} aria-hidden />
          Your kit and ring are only sent once your registration is complete.
        </p>
        <p className={styles.note}>
          <Pill size={16} strokeWidth={1.7} aria-hidden />
          Medication is charged separately and is not included in this payment.
        </p>
      </Reveal>

      <Reveal>
        <StepActions
          start={
            <ButtonLink
              to={ROUTES.onboarding.diagnosticsRing}
              variant="ghost"
              size="sm"
              iconStart={<ArrowLeft size={15} aria-hidden />}
            >
              Back
            </ButtonLink>
          }
        >
          {complete ? (
            <ButtonLink to={ROUTES.onboarding.payment} iconEnd={<ArrowRight size={16} aria-hidden />}>
              Continue to payment
            </ButtonLink>
          ) : (
            <Button disabled iconEnd={<ArrowRight size={16} aria-hidden />}>
              Continue to payment
            </Button>
          )}
        </StepActions>
      </Reveal>
    </motion.section>
  )
}

/** G10: the blood test and ring together, as one package, before payment (Diagnostics sub-step 3). */
export function SummaryPage() {
  const { state, retry } = useDiagnosticsSummary()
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
      <title>Your diagnostics · HELIXA</title>

      <StepIntro
        stepId="diagnostics"
        title="Your diagnostics"
        description="Check your blood test and ring details. You confirm everything together on the next step."
      />
      <DiagnosticsRail current="summary" />

      {state.status === 'loading' && <SetupSkeleton />}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && <SummaryBody checkout={state.data} inclusion={inclusion} />}
    </motion.div>
  )
}
