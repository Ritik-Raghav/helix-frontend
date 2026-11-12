import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Lock, RotateCcw } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { stagger } from '@/lib/motion'
import { StepActions } from '../../components/StepActions/StepActions'
import { StepIntro } from '../../components/StepIntro/StepIntro'
import { useOnboardingProgress } from '../../progress/useOnboardingProgress'
import { CheckoutComplete } from './components/CheckoutComplete/CheckoutComplete'
import { OrderSummary } from './components/OrderSummary/OrderSummary'
import { useCheckout } from './hooks/useCheckout'
import styles from './PaymentStep.module.css'

/** G11: review the package and place the orders (payment provider not connected yet). */
export function PaymentStep() {
  const { state, retry, submit, submitting, submitError } = useCheckout()
  const { guest } = useOnboardingProgress()
  const inclusion = guest?.route === 'non-voyage' ? 'membership' : 'package'

  if (state.status === 'ready' && state.data.completed) return <CheckoutComplete checkout={state.data} />

  const ready = state.status === 'ready' && Boolean(state.data.bloodTest && state.data.ring)

  return (
    <motion.div className={styles.step} variants={stagger(0.12, 0.1)} initial="hidden" animate="visible">
      <title>Review and confirm · HELIXA</title>

      <StepIntro
        stepId="payment"
        title="Review and confirm"
        description={`Everything below is part of your HELIXA ${inclusion}. Check the details, then confirm to place your orders.`}
      />

      {state.status === 'loading' && (
        <div className={styles.skeleton} aria-busy="true" aria-label="Loading">
          <Skeleton width="55%" height="1.75rem" />
          <Skeleton height="5rem" radius="md" />
          <Skeleton height="5rem" radius="md" />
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
        <div className={styles.body}>
          <OrderSummary checkout={state.data} inclusion={inclusion} />

          <Collapse show={Boolean(submitError)}>
            <Alert tone="error">{submitError}</Alert>
          </Collapse>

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
              <Button
                onClick={() => void submit()}
                disabled={!ready}
                loading={submitting}
                loadingLabel="Placing your orders"
                iconStart={<Lock size={15} aria-hidden />}
                iconEnd={<ArrowRight size={16} aria-hidden />}
              >
                Confirm and pay
              </Button>
            </StepActions>
          </Reveal>
        </div>
      )}
    </motion.div>
  )
}
