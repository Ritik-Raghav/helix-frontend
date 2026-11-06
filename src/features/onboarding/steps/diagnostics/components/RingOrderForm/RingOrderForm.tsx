import { ArrowLeft, ArrowRight, CircleCheck, Ruler } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { StepActions } from '../../../../components/StepActions/StepActions'
import { useRingOrderForm } from '../../hooks/useRingOrderForm'
import { RING_JOURNEY, SIZING_TIPS } from '../../model/ringContent'
import type { RingSetup } from '../../model/types'
import { DisclosureCard } from '@/components/ui/DisclosureCard/DisclosureCard'
import { HowItWorks } from '../HowItWorks/HowItWorks'
import { RingOrderPanel } from '../RingOrderPanel/RingOrderPanel'
import { RingOverview } from '../RingOverview/RingOverview'
import { SetupLayout } from '../SetupLayout/SetupLayout'
import styles from './RingOrderForm.module.css'

interface RingOrderFormProps {
  setup: RingSetup
  inclusion: 'package' | 'membership'
}

/** G09 body: the ring across the top, journey and sizing guide beside the order panel. */
export function RingOrderForm({ setup, inclusion }: RingOrderFormProps) {
  const { form, submit, saved, locked, formError, usingBloodTestAddress } = useRingOrderForm(setup)

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <SetupLayout
        overview={<RingOverview inclusion={inclusion} />}
        main={
          <>
            <HowItWorks steps={RING_JOURNEY} />
            <DisclosureCard icon={Ruler} title="Ring sizing guide" hint="How to choose a comfortable fit">
              <ul className={styles.tips}>
                {SIZING_TIPS.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </DisclosureCard>
          </>
        }
        aside={
          <RingOrderPanel form={form} sizes={setup.sizes} usingBloodTestAddress={usingBloodTestAddress} />
        }
        asideLabel="Ring size and delivery"
        locked={locked}
      />

      <Collapse show={locked}>
        <Alert tone="info">
          Your ring is already being prepared. To change the size or address, please contact the Concierge Desk.
        </Alert>
      </Collapse>
      <Collapse show={Boolean(formError)}>
        <Alert tone="error">{formError}</Alert>
      </Collapse>

      <Reveal>
        <StepActions
          start={
            saved ? (
              <p className={styles.saved} aria-live="polite">
                <CircleCheck size={15} strokeWidth={1.8} aria-hidden />
                Saved · Reference {saved.reference}
              </p>
            ) : (
              <ButtonLink
                to={ROUTES.onboarding.diagnosticsBloodTest}
                variant="ghost"
                size="sm"
                iconStart={<ArrowLeft size={15} aria-hidden />}
              >
                Back
              </ButtonLink>
            )
          }
        >
          <Button
            type="submit"
            disabled={locked}
            loading={form.formState.isSubmitting}
            loadingLabel="Saving your ring order"
            iconEnd={<ArrowRight size={16} aria-hidden />}
          >
            Confirm and continue
          </Button>
        </StepActions>
      </Reveal>
    </form>
  )
}
