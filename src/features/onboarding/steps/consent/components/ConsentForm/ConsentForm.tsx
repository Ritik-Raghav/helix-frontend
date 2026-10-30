import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CircleCheck } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Divider } from '@/components/ui/Divider/Divider'
import { EASE_OUT, stagger } from '@/lib/motion'
import { StepActions } from '../../../../components/StepActions/StepActions'
import { useConsentForm } from '../../hooks/useConsentForm'
import type { ConsentSet } from '../../model/types'
import { ConsentAside } from '../ConsentAside/ConsentAside'
import { ConsentItem } from '../ConsentItem/ConsentItem'
import { NotificationPreferences } from '../NotificationPreferences/NotificationPreferences'
import styles from './ConsentForm.module.css'

/** The consent form, rendered once the wording has loaded from the server. */
export function ConsentForm({ set }: { set: ConsentSet }) {
  const form = useConsentForm(set)
  const { accepted, toggle, requiredDone, requiredTotal, ready } = form
  const required = set.consents.filter((c) => c.required)
  const optional = set.consents.filter((c) => !c.required)

  return (
    <form
      className={styles.layout}
      onSubmit={(event) => {
        event.preventDefault()
        void form.submit()
      }}
    >
      <div className={styles.main}>
        <Card accent className={styles.card} aria-labelledby="consents-title">
          <motion.div className={styles.cardBody} variants={stagger(0.05, 0.1)}>
            <Reveal className={styles.cardHeader}>
              <div>
                <h2 id="consents-title" className={styles.cardTitle}>
                  Required consents
                </h2>
                <p className={styles.cardText}>We need each of these to provide your care.</p>
              </div>
              <span className={styles.counter} data-done={ready || undefined} aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={requiredDone}
                    initial={{ y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                  >
                    {requiredDone}
                  </motion.span>
                </AnimatePresence>
                &nbsp;of {requiredTotal} confirmed
              </span>
            </Reveal>

            <fieldset className={styles.group}>
              <legend className="sr-only">Required consents</legend>
              {required.map((consent) => (
                <Reveal key={consent.key}>
                  <ConsentItem
                    consent={consent}
                    checked={accepted.has(consent.key)}
                    onChange={(checked) => toggle(consent.key, checked)}
                  />
                </Reveal>
              ))}
            </fieldset>

            <Reveal>
              <Divider label="Optional" />
            </Reveal>

            <fieldset className={styles.group}>
              <legend className="sr-only">Optional consents</legend>
              {optional.map((consent) => (
                <Reveal key={consent.key}>
                  <ConsentItem
                    consent={consent}
                    checked={accepted.has(consent.key)}
                    onChange={(checked) => toggle(consent.key, checked)}
                  />
                </Reveal>
              ))}
            </fieldset>
          </motion.div>
        </Card>

        <Card className={styles.card} aria-labelledby="notifications-title">
          <div className={styles.cardBody}>
            <div>
              <h2 id="notifications-title" className={styles.cardTitle}>
                Notification preferences
              </h2>
              <p className={styles.cardText}>
                Choose how we let you know about updates. Important safety messages are always sent by email and SMS.
              </p>
            </div>
            <NotificationPreferences value={form.preferences} onChange={form.setPreference} />
          </div>
        </Card>

        <Collapse show={Boolean(form.error)}>
          <Alert tone="error">{form.error}</Alert>
        </Collapse>

        <Reveal>
          <StepActions
            start={
              <p className={styles.status} data-done={ready || undefined} aria-live="polite">
                <CircleCheck size={15} strokeWidth={1.8} className={styles.statusIcon} aria-hidden />
                {ready
                  ? 'All required consents confirmed.'
                  : `Please confirm ${requiredTotal - requiredDone} more required ${requiredTotal - requiredDone === 1 ? 'item' : 'items'}.`}
              </p>
            }
          >
            <Button
              type="submit"
              disabled={!ready}
              loading={form.submitting}
              loadingLabel="Saving your consent"
              iconEnd={<ArrowRight size={16} aria-hidden />}
            >
              Continue
            </Button>
          </StepActions>
        </Reveal>
      </div>

      <ConsentAside version={set.version} effectiveAt={set.effectiveAt} />
    </form>
  )
}
