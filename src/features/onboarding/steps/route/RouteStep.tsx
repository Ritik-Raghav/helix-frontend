import { motion } from 'motion/react'
import { ArrowRight, Info } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { stagger } from '@/lib/motion'
import { StepActions } from '../../components/StepActions/StepActions'
import { StepIntro } from '../../components/StepIntro/StepIntro'
import { RouteComparison } from './components/RouteComparison/RouteComparison'
import { RouteOptionCard } from './components/RouteOptionCard/RouteOptionCard'
import { useRouteSelection } from './hooks/useRouteSelection'
import { ROUTE_OPTIONS } from './model/routeContent'
import styles from './RouteStep.module.css'

/** G04: Voyage or Non-Voyage route selection (onboarding step 2). */
export function RouteStep() {
  const { route, select, submit, submitting, error } = useRouteSelection()

  return (
    <motion.div
      className={styles.step}
      data-width="wide"
      variants={stagger(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <title>Choose your route · HELIXA</title>

      <StepIntro
        stepId="route"
        title="Welcome to HELIXA."
        description="Your journey to better health starts here. Please choose the route that best suits your journey."
      />

      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <fieldset className={styles.options}>
          <legend className="sr-only">Choose your route</legend>
          <motion.div className={styles.grid} variants={stagger(0.1)}>
            {ROUTE_OPTIONS.map((option) => (
              <RouteOptionCard
                key={option.value}
                option={option}
                name="route"
                selected={route === option.value}
                onSelect={() => select(option.value)}
              />
            ))}
          </motion.div>
        </fieldset>

        <Reveal>
          <RouteComparison selected={route} />
        </Reveal>

        <Collapse show={Boolean(error)}>
          <Alert tone="error">{error}</Alert>
        </Collapse>

        <Reveal>
          <StepActions
            start={
              <p className={styles.reassurance}>
                <Info size={14} strokeWidth={1.8} className={styles.reassuranceIcon} aria-hidden />
                You can confirm or change your route after your consultations.
              </p>
            }
          >
            <Button
              type="submit"
              disabled={!route}
              loading={submitting}
              loadingLabel="Saving your route"
              iconEnd={<ArrowRight size={16} aria-hidden />}
            >
              Continue
            </Button>
          </StepActions>
        </Reveal>
      </form>
    </motion.div>
  )
}
