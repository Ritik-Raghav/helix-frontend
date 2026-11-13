import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarClock, ClipboardList, RotateCcw, Share2, Target } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { programmePath, ROUTES } from '@/config/routes'
import { toApiError } from '@/lib/api/errors'
import { cx } from '@/lib/cx'
import { fadeUp, stagger } from '@/lib/motion'
import { setTaskDone } from '../../api/programmesApi'
import { ContentCard } from '../../components/ContentCard/ContentCard'
import { TaskList } from '../../components/TaskList/TaskList'
import { usePlan } from '../../hooks/useProgrammes'
import { formatDate, PLAN_STATUS, PROGRAMME_LOOK } from '../../model/content'
import type { Plan, PlanTask, ProgrammeCode } from '../../model/types'
import styles from './PlanPage.module.css'

function BackLink() {
  return (
    <ButtonLink to={ROUTES.programmes} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
      Programmes
    </ButtonLink>
  )
}

function ProgrammeSection({ code, text }: { code: ProgrammeCode; text: string | null }) {
  const look = PROGRAMME_LOOK[code]
  return (
    <section className={cx(styles.programme, styles[look.tone])} aria-labelledby={`${look.slug}-plan`}>
      <h2 id={`${look.slug}-plan`} className={styles.programmeTitle}>
        {look.title}
      </h2>
      <p className={styles.text}>{text ?? 'This part of your plan follows your consultation.'}</p>
      <Link to={programmePath(look.slug)} className={styles.link}>
        Open {look.title} <ArrowRight size={14} aria-hidden />
      </Link>
    </section>
  )
}

function PlanView({ initial }: { initial: Plan }) {
  const [plan, setPlan] = useState(initial)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const status = PLAN_STATUS[plan.status]
  const open = plan.tasks.filter((task) => !task.completedAt).length

  const toggle = async (task: PlanTask, done: boolean) => {
    const previous = plan
    setError(null)
    setSavingId(task.id)
    setPlan({ ...plan, tasks: plan.tasks.map((item) => (item.id === task.id ? { ...item, completedAt: done ? new Date().toISOString() : null } : item)) })
    try {
      const next = await setTaskDone(task.id, done)
      if (next) setPlan(next)
    } catch (err) {
      setPlan(previous)
      const apiError = toApiError(err)
      setError(apiError.kind === 'http' && apiError.status === 409 ? apiError.message : "That didn't save. Please try again.")
    } finally {
      setSavingId(null)
    }
  }

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>My plan · HELIXA</title>
      <Reveal>
        <BackLink />
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.div className={styles.chips} variants={fadeUp}>
          <Chip tone={status.tone} dot>
            {status.label}
          </Chip>
          <span className={styles.version}>Version {plan.version}</span>
        </motion.div>
        <motion.h1 className={styles.title} variants={fadeUp}>
          My plan
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          {plan.status === 'approved' ? '' : `${status.text} `}
          Approved{plan.approvedBy ? ` by ${plan.approvedBy.name}` : ''} on {formatDate(plan.approvedAt)}.
        </motion.p>
      </motion.header>

      <div className={styles.layout}>
        <div className={styles.main}>
          {plan.goals.length > 0 && (
            <ContentCard id="goals-title" title="Your goals" icon={Target}>
              <ul className={styles.goals}>
                {plan.goals.map((goal) => (
                  <li key={goal}>{goal}</li>
                ))}
              </ul>
            </ContentCard>
          )}

          <Card className={styles.programmes}>
            <ProgrammeSection code="CELLULAR_ADVANTAGE" text={plan.cellularAdvantage} />
            <ProgrammeSection code="SACRED_VITALITY" text={plan.sacredVitality} />
          </Card>

          <ContentCard id="monitoring-title" title="Monitoring" icon={CalendarClock}>
            {plan.monitoring.length ? (
              <dl className={styles.facts}>
                {plan.monitoring.map((item) => (
                  <div key={item.what}>
                    <dt>{item.what}</dt>
                    <dd>{item.frequency ?? 'As advised'}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className={styles.text}>Nothing to monitor beyond your usual check-ins.</p>
            )}
          </ContentCard>

          <ContentCard id="referrals-title" title="Referrals" icon={Share2} tone="ivory">
            {plan.referrals.length ? (
              <ul className={styles.referrals}>
                {plan.referrals.map((referral) => (
                  <li key={referral.to}>
                    <span className={styles.itemTitle}>{referral.to}</span>
                    {referral.reason && <span className={styles.text}>{referral.reason}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.text}>No referrals. Everything is covered within your HELIXA programmes.</p>
            )}
          </ContentCard>
        </div>

        <aside className={styles.aside}>
          <ContentCard id="tasks-title" title={open ? `To do (${open})` : 'To do'} icon={ClipboardList}>
            {plan.tasks.length ? (
              <TaskList tasks={plan.tasks} onToggle={(task, done) => void toggle(task, done)} savingId={savingId} />
            ) : (
              <p className={styles.text}>Nothing to do right now.</p>
            )}
            <Collapse show={Boolean(error)}>
              <Alert tone="error">{error}</Alert>
            </Collapse>
          </ContentCard>
          <Card tone="ivory" className={styles.review}>
            <p className={styles.reviewLabel}>Next review</p>
            <p className={styles.reviewDate}>{plan.nextReviewAt ? formatDate(plan.nextReviewAt) : 'To be arranged'}</p>
            <ButtonLink to={ROUTES.consultations} size="sm" variant="secondary">
              Book a follow-up
            </ButtonLink>
          </Card>
        </aside>
      </div>
    </motion.div>
  )
}

/** G33: the combined plan (approved versions only; Voyage plans stay Provisional until the Blueprint, BR-18). */
export function PlanPage() {
  const { state, retry } = usePlan()

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading your plan">
        <Skeleton width="8rem" height="2.25rem" radius="pill" />
        <Skeleton width="16rem" height="3rem" />
        <Skeleton height="20rem" radius="lg" />
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className={styles.page}>
        <BackLink />
        <Reveal className={styles.error}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
            Try again
          </Button>
        </Reveal>
      </div>
    )
  }
  if (!state.data) {
    return (
      <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
        <title>My plan · HELIXA</title>
        <Reveal>
          <BackLink />
        </Reveal>
        <Card tone="ivory" className={styles.empty}>
          <ClipboardList size={22} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden />
          <p className={styles.emptyTitle}>No plan yet</p>
          <p className={styles.text}>
            Your combined plan is prepared once your results have been reviewed and you have met your HELIXA doctor and
            Ayurvedic practitioner.
          </p>
          <ButtonLink to={ROUTES.consultations} size="sm" variant="secondary">
            Your consultations
          </ButtonLink>
        </Card>
      </motion.div>
    )
  }
  return <PlanView initial={state.data} />
}
