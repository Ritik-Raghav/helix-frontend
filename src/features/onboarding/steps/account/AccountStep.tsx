import { AnimatePresence, motion } from 'motion/react'
import { EASE_OUT, stagger } from '@/lib/motion'
import { StepIntro } from '../../components/StepIntro/StepIntro'
import { AccountDetailsForm } from './components/AccountDetailsForm/AccountDetailsForm'
import { ContactVerification } from './components/ContactVerification/ContactVerification'
import { useAccountRegistration } from './hooks/useAccountRegistration'
import styles from './AccountStep.module.css'

const PHASE_COPY = {
  details: {
    title: 'Create your account',
    description: 'We use these details to provide care that meets the rules where you live.',
  },
  verify: {
    title: 'Verify your phone',
    description: "Enter the six-digit code we've sent by text message to confirm it's you.",
  },
} as const

/** G03: Create account and verify (onboarding step 1). */
export function AccountStep() {
  const { phase, details, targets, submitDetails, verify, resend, changePhone } = useAccountRegistration()
  const copy = PHASE_COPY[phase]

  return (
    <>
      <title>{`${copy.title} · HELIXA`}</title>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={phase}
          className={styles.step}
          variants={stagger(0.12, 0.1)}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, y: -12, transition: { duration: 0.3, ease: EASE_OUT } }}
        >
          <StepIntro stepId="account" title={copy.title} description={copy.description} />

          {phase === 'verify' && targets ? (
            <ContactVerification targets={targets} onVerify={verify} onResend={resend} onChangePhone={changePhone} />
          ) : (
            <AccountDetailsForm initialValues={details} onSubmit={submitDetails} />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  )
}
