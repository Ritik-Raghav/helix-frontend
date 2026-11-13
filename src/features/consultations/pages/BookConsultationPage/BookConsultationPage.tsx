import { useState } from 'react'
import { motion } from 'motion/react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarX2, RotateCcw } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { consultationPath, ROUTES } from '@/config/routes'
import { LongTextInput } from '@/features/onboarding/steps/assessment/components/LongTextInput/LongTextInput'
import { toApiError } from '@/lib/api/errors'
import { fadeUp, stagger } from '@/lib/motion'
import { bookConsultation, rescheduleConsultation } from '../../api/consultationsApi'
import { PractitionerAvatar } from '../../components/PractitionerAvatar/PractitionerAvatar'
import { SlotPicker } from '../../components/SlotPicker/SlotPicker'
import { useConsultation } from '../../hooks/useConsultation'
import { usePractitioners } from '../../hooks/usePractitioners'
import { useSlots } from '../../hooks/useSlots'
import { formatLongDay, formatTime, formatWhen, zoneLabel } from '../../model/format'
import { programmeFromSlug, PROGRAMMES } from '../../model/programmes'
import type { ConsultationDetail, ProgrammeCode } from '../../model/types'
import styles from './BookConsultationPage.module.css'

const PURPOSE_MAX = 1000

const joinNames = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`

/** Who the guest may meet: the programme's published, bookable practitioners. */
function WhoYouMeet({ programme }: { programme: ProgrammeCode }) {
  const { state } = usePractitioners()
  const team = state.status === 'ready' ? state.data.filter((p) => p.programme === programme && p.bookable) : []
  if (team.length === 0) return <>{PROGRAMMES[programme].practitionerType}</>
  return (
    <span className={styles.team}>
      <span className={styles.avatars}>
        {team.slice(0, 3).map((practitioner) => (
          <PractitionerAvatar key={practitioner.id} photoUrl={practitioner.photoUrl} size="sm" />
        ))}
      </span>
      {joinNames(team.map((practitioner) => practitioner.name))}
    </span>
  )
}

type Mode = { kind: 'book'; programme: ProgrammeCode } | { kind: 'reschedule'; consultation: ConsultationDetail }

function failureMessage(err: unknown) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "We couldn't reach HELIXA. Please check your connection."
  if (error.status === 409 || error.status === 422) return error.message
  return "We couldn't confirm that time. Please try again."
}

function Booking({ mode }: { mode: Mode }) {
  const navigate = useNavigate()
  const programmeCode = mode.kind === 'book' ? mode.programme : mode.consultation.programme
  const programme = PROGRAMMES[programmeCode]
  const { state, retry } = useSlots(mode.kind === 'book' ? { programme: programmeCode } : { consultationId: mode.consultation.id })
  const [choice, setChoice] = useState<string | null>(null)
  const [zone] = useState(() => zoneLabel(new Date().toISOString()))
  const [purpose, setPurpose] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // A slot taken by someone else disappears when the times reload, and with it the choice.
  const startsAt =
    state.status === 'ready' && state.data.days.some((day) => day.slots.some((slot) => slot.startsAt === choice))
      ? choice
      : null

  const confirm = async () => {
    if (!startsAt) return
    setSubmitting(true)
    setError(null)
    try {
      const consultation =
        mode.kind === 'book'
          ? await bookConsultation({ programme: programmeCode, startsAt, purpose: purpose.trim() || undefined })
          : await rescheduleConsultation(mode.consultation.id, startsAt)
      navigate(consultationPath(consultation.id), { state: { notice: mode.kind === 'book' ? 'booked' : 'rescheduled' } })
    } catch (err) {
      setError(failureMessage(err))
      const code = toApiError(err).code
      if (code === 'SLOT_TAKEN' || code === 'SLOT_UNAVAILABLE') retry()
      setSubmitting(false)
    }
  }

  const backTo = mode.kind === 'book' ? ROUTES.consultations : consultationPath(mode.consultation.id)

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>{`${mode.kind === 'book' ? 'Book a consultation' : 'Reschedule'} · HELIXA`}</title>

      <Reveal>
        <ButtonLink to={backTo} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
          {mode.kind === 'book' ? 'Consultations' : 'Back to consultation'}
        </ButtonLink>
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.div variants={fadeUp}>
          <Chip tone={programme.tone}>
            {programme.title} · {programme.practitionerType}
          </Chip>
        </motion.div>
        <motion.h1 className={styles.title} variants={fadeUp}>
          {mode.kind === 'book' ? 'Choose a time' : 'Choose a new time'}
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          {mode.kind === 'book'
            ? `${programme.focus} Times are shown in your local time (${zone}).`
            : `Currently ${formatWhen(mode.consultation.startsAt)}. You can move it ${mode.consultation.change.reschedulesLeft} more ${
                mode.consultation.change.reschedulesLeft === 1 ? 'time' : 'times'
              }.`}
        </motion.p>
      </motion.header>

      <div className={styles.layout}>
        <Card accent className={styles.pickerCard} aria-label="Available times">
          {state.status === 'loading' && (
            <div className={styles.loading} aria-busy="true" aria-label="Loading available times">
              <div className={styles.skeletonStrip}>
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} width="4.25rem" height="5.5rem" radius="lg" />
                ))}
              </div>
              <Skeleton width="14rem" height="1.75rem" />
              <Skeleton height="8rem" radius="lg" />
            </div>
          )}
          {state.status === 'error' && (
            <div className={styles.error}>
              <Alert tone="error">{state.message}</Alert>
              {state.code !== 'CHANGE_CUTOFF_PASSED' && state.code !== 'NOT_CHANGEABLE' && (
                <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
                  Try again
                </Button>
              )}
            </div>
          )}
          {state.status === 'ready' &&
            (state.data.days.length > 0 ? (
              <SlotPicker days={state.data.days} value={startsAt} onChange={setChoice} />
            ) : (
              <div className={styles.empty}>
                <CalendarX2 size={22} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden />
                <p className={styles.emptyTitle}>No times available just now</p>
                <p className={styles.emptyText}>
                  New times open every day. Please check again soon, or contact the Concierge Desk and we will arrange one
                  for you.
                </p>
              </div>
            ))}
        </Card>

        <aside className={styles.aside}>
          <Card className={styles.summary} aria-labelledby="summary-title">
            <h2 id="summary-title" className={styles.summaryTitle}>
              Your consultation
            </h2>
            <dl className={styles.details}>
              <div>
                <dt>With</dt>
                <dd>
                  {mode.kind === 'reschedule' && mode.consultation.practitioner ? (
                    <span className={styles.team}>
                      <PractitionerAvatar photoUrl={mode.consultation.practitioner.photoUrl} size="sm" />
                      {mode.consultation.practitioner.name}
                    </span>
                  ) : (
                    <WhoYouMeet programme={programmeCode} />
                  )}
                </dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>{state.status === 'ready' ? state.data.durationMinutes : 45} minutes · video</dd>
              </div>
              <div>
                <dt>When</dt>
                <dd className={startsAt ? undefined : styles.placeholder}>
                  {startsAt ? (
                    <>
                      {formatLongDay(startsAt)}
                      <br />
                      {formatTime(startsAt)} {zoneLabel(startsAt)}
                    </>
                  ) : (
                    'Choose a time'
                  )}
                </dd>
              </div>
            </dl>

            {mode.kind === 'book' && (
              <div className={styles.purpose}>
                <label htmlFor="purpose" className={styles.purposeLabel}>
                  Anything you would like to discuss? <span className={styles.optional}>Optional</span>
                </label>
                <LongTextInput
                  id="purpose"
                  value={purpose}
                  onChange={setPurpose}
                  maxLength={PURPOSE_MAX}
                  placeholder="For example: my energy levels and sleep"
                />
                <p className={styles.private}>Shared only with your HELIXA practitioner.</p>
              </div>
            )}

            <Collapse show={Boolean(error)}>
              <Alert tone="error">{error}</Alert>
            </Collapse>

            <Button
              fullWidth
              onClick={confirm}
              disabled={!startsAt}
              loading={submitting}
              iconEnd={<ArrowRight size={16} aria-hidden />}
            >
              {mode.kind === 'book' ? 'Confirm booking' : 'Confirm new time'}
            </Button>
            <p className={styles.fine}>
              You can reschedule or cancel up to 24 hours before. A confirmation is sent to your email.
            </p>
          </Card>
        </aside>
      </div>
    </motion.div>
  )
}

/** Book a consultation in one programme: /consultations/book/:programme */
export function BookConsultationPage() {
  const { programme } = useParams()
  const info = programmeFromSlug(programme)
  if (!info) return <Navigate to={ROUTES.consultations} replace />
  return <Booking key={info.code} mode={{ kind: 'book', programme: info.code }} />
}

/** Move an existing consultation: /consultations/:consultationId/reschedule */
export function RescheduleConsultationPage() {
  const { consultationId = '' } = useParams()
  const { state, retry } = useConsultation(consultationId)

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading consultation">
        <Skeleton width="10rem" height="2.75rem" radius="pill" />
        <Skeleton width="20rem" height="3rem" />
        <Skeleton height="24rem" radius="lg" />
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <Reveal className={styles.error}>
        <Alert tone="error">{state.message}</Alert>
        <Button variant="secondary" size="sm" onClick={retry} iconStart={<RotateCcw size={15} aria-hidden />}>
          Try again
        </Button>
      </Reveal>
    )
  }
  if (!state.data.change.canReschedule) return <Navigate to={consultationPath(state.data.id)} replace />
  return <Booking mode={{ kind: 'reschedule', consultation: state.data }} />
}
