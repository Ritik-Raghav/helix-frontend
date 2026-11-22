import { motion } from 'motion/react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import { StepIntro } from '../../components/StepIntro/StepIntro'
import { useOnboardingProgress } from '../../progress/useOnboardingProgress'
import { CheckoutComplete } from './components/CheckoutComplete/CheckoutComplete'
import { CheckoutPanel } from './components/CheckoutPanel/CheckoutPanel'
import { PackageDetails } from './components/PackageDetails/PackageDetails'
import { useCheckout } from './hooks/useCheckout'
import styles from './PaymentStep.module.css'

/** G11: review the package, pay with PayPal (when switched on), and place the orders. */
export function PaymentStep() {
  const { state, retry, submit, apply, submitting, submitError } = useCheckout()
  const { guest } = useOnboardingProgress()
  const inclusion = guest?.route === 'non-voyage' ? 'membership' : 'package'

  if (state.status === 'ready' && state.data.completed) return <CheckoutComplete checkout={state.data} />

  const payment = state.status === 'ready' ? state.data.payment : null

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>Confirm and pay · HELIXA</title>

      <StepIntro
        stepId="payment"
        title="Confirm and pay"
        description={
          payment
            ? `Review your HELIXA ${inclusion}, then pay securely with PayPal. Your orders are placed as soon as the payment is confirmed.`
            : `Everything below is part of your HELIXA ${inclusion}. Check the details, then confirm to place your orders.`
        }
      />

      {state.status === 'loading' && (
        <div className={styles.layout} aria-busy="true" aria-label="Loading">
          <Skeleton height="30rem" radius="lg" />
          <Skeleton height="24rem" radius="lg" />
        </div>
      )}

      {state.status === 'error' && (
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      )}

      {state.status === 'ready' && (
        <motion.div className={styles.layout} variants={stagger(0.1)}>
          <div className={styles.main}>
            <PackageDetails checkout={state.data} inclusion={inclusion} />
          </div>
          <div className={styles.aside}>
            <CheckoutPanel
              checkout={state.data}
              ready={Boolean(state.data.bloodTest && state.data.ring)}
              onSubmit={() => void submit()}
              onPaid={apply}
              submitting={submitting}
              submitError={submitError}
            />
          </div>
          <Reveal className={styles.back}>
            <ButtonLink
              to={ROUTES.onboarding.diagnosticsSummary}
              variant="ghost"
              size="sm"
              iconStart={<ArrowLeft size={15} aria-hidden />}
            >
              Back to summary
            </ButtonLink>
          </Reveal>
        </motion.div>
      )}
    </motion.div>
  )
}
