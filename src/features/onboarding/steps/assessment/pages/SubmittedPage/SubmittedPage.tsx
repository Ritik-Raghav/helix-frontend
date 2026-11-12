import { Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Droplet, Lock, ScanLine, Stethoscope, Watch, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { ROUTES } from '@/config/routes'
import { EASE_OUT, fadeUp, stagger } from '@/lib/motion'
import { useAssessment } from '../../hooks/useAssessment'
import styles from './SubmittedPage.module.css'

interface NextStep {
  title: string
  text: string
  icon: LucideIcon
}

const NEXT_STEPS: readonly NextStep[] = [
  {
    title: 'Blood-test kit',
    text: 'The laboratory sends your blood-test kit to your door, and your results come to your HELIXA record.',
    icon: Droplet,
  },
  {
    title: 'Ring delivery and connection',
    text: 'Your health-monitoring ring arrives with simple steps to connect it to HELIXA.',
    icon: Watch,
  },
  {
    title: 'Scan appointment',
    text: 'Once your registration is complete, you choose a scan appointment at a partner clinic convenient for you.',
    icon: ScanLine,
  },
  {
    title: 'HELIXA professional review',
    text: 'Your professionals read your answers alongside your results and prepare your personalised plan.',
    icon: Stethoscope,
  },
]

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** G06-F: confirmation once the assessment is submitted, with what happens next. */
export function SubmittedPage() {
  const { submitted, submittedAt } = useAssessment()

  if (!submitted) return <Navigate to={ROUTES.onboarding.assessmentReview} replace />

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Assessment received · HELIXA</title>

      <header className={styles.hero}>
        <motion.div variants={fadeUp} className={styles.seal}>
          <svg viewBox="0 0 64 64" aria-hidden>
            <motion.circle
              cx="32"
              cy="32"
              r="30"
              className={styles.sealRing}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.2 }}
            />
            <motion.path
              d="M20 33.5l8 8 16-17"
              className={styles.sealTick}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.9 }}
            />
          </svg>
        </motion.div>
        <motion.div variants={fadeUp}>
          <Chip tone="gold" dot>
            Step 04 · Assessment received
          </Chip>
        </motion.div>
        <motion.h1 variants={fadeUp} className={styles.title}>
          Your health assessment has been received
        </motion.h1>
        <motion.p variants={fadeUp} className={styles.lead}>
          Your answers will be read alongside your blood-test results, scan reports and ring data, so your plan reflects
          the whole picture.
        </motion.p>
        {submittedAt && (
          <motion.p variants={fadeUp} className={styles.meta}>
            Received {dateFormat.format(submittedAt)}
          </motion.p>
        )}
      </header>

      <Card accent className={styles.steps} aria-labelledby="next-steps-title">
        <div className={styles.stepsHeader}>
          <h2 id="next-steps-title" className={styles.stepsTitle}>
            What happens next
          </h2>
          <span className={styles.stepsCount}>4 steps</span>
        </div>
        <motion.ol className={styles.list} variants={stagger(0.08, 0.2)}>
          {NEXT_STEPS.map(({ title, text, icon: Icon }, index) => (
            <motion.li key={title} className={styles.item} variants={fadeUp}>
              <span className={styles.itemNumber} aria-hidden>
                {index + 1}
              </span>
              <div className={styles.itemBody}>
                <p className={styles.itemTitle}>{title}</p>
                <p className={styles.itemText}>{text}</p>
              </div>
              <Icon size={20} strokeWidth={1.4} className={styles.itemIcon} aria-hidden />
            </motion.li>
          ))}
        </motion.ol>
      </Card>

      <Reveal className={styles.actions}>
        <ButtonLink to={ROUTES.onboarding.diagnostics} iconEnd={<ArrowRight size={16} aria-hidden />}>
          Continue to diagnostic setup
        </ButtonLink>
        <ButtonLink to={ROUTES.dashboard} variant="ghost">
          Return to dashboard
        </ButtonLink>
      </Reveal>

      <Reveal className={styles.footnote}>
        <Lock size={13} strokeWidth={1.8} aria-hidden />
        Your answers are encrypted and seen only by your authorised HELIXA professionals.
      </Reveal>
    </motion.div>
  )
}
