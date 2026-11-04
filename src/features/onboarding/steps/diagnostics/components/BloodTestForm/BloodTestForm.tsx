import { ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { ROUTES } from '@/config/routes'
import { StepActions } from '../../../../components/StepActions/StepActions'
import { useBloodTestForm } from '../../hooks/useBloodTestForm'
import type { BloodTestSetup } from '../../model/types'
import { CollectionForm } from '../CollectionForm/CollectionForm'
import { HowItWorks } from '../HowItWorks/HowItWorks'
import { PreparationNotes } from '../PreparationNotes/PreparationNotes'
import { TestOverview } from '../TestOverview/TestOverview'
import styles from './BloodTestForm.module.css'

interface BloodTestFormProps {
  setup: BloodTestSetup
  inclusion: 'package' | 'membership'
}

/** G07 body: the included test on the left, where to send it on the right, actions below. */
export function BloodTestForm({ setup, inclusion }: BloodTestFormProps) {
  const { test, defaults } = setup
  const { form, submit, saved, locked, formError } = useBloodTestForm(setup)
  const outsideCoverage = !saved && !test.countries.includes(defaults.countryCode)

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <div className={styles.layout}>
        <div className={styles.overview}>
          <TestOverview test={test} inclusion={inclusion} />
        </div>
        <div className={styles.main}>
          <HowItWorks collection={test.collection} />
          <PreparationNotes notes={test.preparation} medicalGuidance={test.medicalGuidance} />
        </div>

        <fieldset className={styles.aside} disabled={locked}>
          <legend className="sr-only">Where to send your kit</legend>
          <CollectionForm form={form} test={test} outsideCoverage={outsideCoverage} />
        </fieldset>
      </div>

      <Collapse show={locked}>
        <Alert tone="info">
          Your blood test has already been sent to the laboratory. To change the address, please contact the Concierge
          Desk.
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
                to={ROUTES.onboarding.assessmentSubmitted}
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
            loadingLabel="Saving your blood test details"
            iconEnd={<ArrowRight size={16} aria-hidden />}
          >
            Confirm and continue
          </Button>
        </StepActions>
      </Reveal>
    </form>
  )
}
