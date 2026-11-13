import { motion } from 'motion/react'
import { ArrowRight, CircleCheck, ClipboardList, RotateCcw } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { ROUTES } from '@/config/routes'
import { useAppSession } from '@/features/app/session/useAppSession'
import { reviewCopy } from '@/features/dashboard/model/statusCopy'
import { fadeUp, stagger } from '@/lib/motion'
import { DiagnosticsStrip } from '../../components/DiagnosticsStrip/DiagnosticsStrip'
import { ProgrammeSummaryCard } from '../../components/ProgrammeSummaryCard/ProgrammeSummaryCard'
import { TaskList } from '../../components/TaskList/TaskList'
import { useProgrammesHub } from '../../hooks/useProgrammes'
import { formatDate, PLAN_STATUS } from '../../model/content'
import type { ProgrammesHub } from '../../model/types'
import styles from './ProgrammesHubPage.module.css'

function Hub({ data }: { data: ProgrammesHub }) {
  const { user } = useAppSession()
  const review = reviewCopy(data.review)
  const plan = data.plan ? PLAN_STATUS[data.plan.status] : null

  return (
    <>
      <Reveal>
        <div className={styles.included}>
          <CircleCheck size={18} strokeWidth={1.7} className={styles.includedIcon} aria-hidden />
          <p>
            Both programmes are included in your HELIXA {user.route === 'voyage' ? 'package' : 'membership'}. They run side by
            side, linked to the same diagnostics.
          </p>
        </div>
      </Reveal>

      <motion.section className={styles.programmes} variants={stagger(0.1)} aria-label="Your programmes">
        {data.programmes.map((programme) => (
          <ProgrammeSummaryCard key={programme.type} programme={programme} />
        ))}
      </motion.section>

      <motion.section className={styles.section} variants={stagger(0.06)} aria-labelledby="plan-title">
        <motion.div className={styles.planRow} variants={fadeUp}>
          <Card accent className={styles.planCard}>
            <div className={styles.planHead}>
              <h2 id="plan-title" className={styles.sectionTitle}>
                My plan
              </h2>
              {plan && data.plan ? (
                <Chip tone={plan.tone} dot>
                  {plan.label} · version {data.plan.version}
                </Chip>
              ) : (
                <Chip tone="neutral" dot>
                  No plan yet
                </Chip>
              )}
            </div>
            <p className={styles.text}>
              {data.plan
                ? `${plan?.text} Approved ${formatDate(data.plan.approvedAt)}.${data.plan.nextReviewAt ? ` Next review ${formatDate(data.plan.nextReviewAt)}.` : ''}`
                : 'Your combined plan brings both programmes together. It is prepared after your results are reviewed and your consultations are complete.'}
            </p>
            {data.plan && (
              <div>
                <ButtonLink to={ROUTES.plan} iconEnd={<ArrowRight size={16} aria-hidden />}>
                  View my combined plan
                </ButtonLink>
              </div>
            )}
          </Card>

          <Card tone="ivory" className={styles.planCard} aria-labelledby="tasks-title">
            <h2 id="tasks-title" className={styles.sectionTitle}>
              <ClipboardList size={17} strokeWidth={1.6} className={styles.titleIcon} aria-hidden />
              To do
            </h2>
            {data.tasks.length > 0 ? (
              <>
                <TaskList tasks={data.tasks} />
                <ButtonLink to={ROUTES.plan} size="sm" variant="ghost" iconEnd={<ArrowRight size={15} aria-hidden />}>
                  Tick them off in My plan
                </ButtonLink>
              </>
            ) : (
              <p className={styles.text}>{data.plan ? 'Nothing to do right now.' : 'Your tasks appear here with your plan.'}</p>
            )}
          </Card>
        </motion.div>
      </motion.section>

      <motion.section className={styles.section} variants={stagger(0.06)} aria-labelledby="diagnostics-title">
        <motion.div className={styles.sectionHead} variants={fadeUp}>
          <h2 id="diagnostics-title" className={styles.sectionTitle}>
            Shared diagnostics
          </h2>
          <p className={styles.hint}>
            {review.headline}. {review.text}
          </p>
        </motion.div>
        <DiagnosticsStrip diagnostics={data.diagnostics} />
      </motion.section>

      <Reveal>
        <p className={styles.note}>
          <span className={styles.noteRule} aria-hidden />
          Your HELIXA professionals recommend the right emphasis for each programme based on your diagnostics and goals.
        </p>
      </Reveal>
    </>
  )
}

/** G30: both programmes, always shown (BR-02), with the plan, tasks and shared diagnostics. */
export function ProgrammesHubPage() {
  const { state, retry } = useProgrammesHub()

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>Programmes · HELIXA</title>
      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.h1 className={styles.title} variants={fadeUp}>
          Programmes
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          Cellular Advantage™ and Sacred Vitality™: a medical and an Ayurvedic programme, shaped around you.
        </motion.p>
      </motion.header>

      {state.status === 'loading' && (
        <div className={styles.loading} aria-busy="true" aria-label="Loading your programmes">
          <Skeleton height="3.5rem" radius="lg" />
          <div className={styles.programmes}>
            <Skeleton height="26rem" radius="lg" />
            <Skeleton height="26rem" radius="lg" />
          </div>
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
      {state.status === 'ready' && <Hub data={state.data} />}
    </motion.div>
  )
}
