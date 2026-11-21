import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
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
import { PractitionerChoice } from '../../components/PractitionerChoice/PractitionerChoice'
import { SlotPicker } from '../../components/SlotPicker/SlotPicker'
import { rememberConsultation, useConsultation } from '../../hooks/useConsultation'
import { forgetConsultationsHub, useConsultationsHub } from '../../hooks/useConsultationsHub'
import { usePractitioners } from '../../hooks/usePractitioners'
import { useSlots } from '../../hooks/useSlots'
import { formatLongDay, formatTime, formatWhen, zoneLabel } from '../../model/format'
import { bookableTeam, choiceSetup, type ChoiceOption, type ChoiceSetup } from '../../model/practitionerChoice'
import { programmeFromSlug, PROGRAMMES } from '../../model/programmes'
import type {
  ConsultationDetail,
  PractitionerChoice as Choice,
  PractitionerProfile,
  PractitionerRef,
  ProgrammeCode,
} from '../../model/types'
import styles from './BookConsultationPage.module.css'

const PURPOSE_MAX = 1000

const joinNames = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`

interface WithWhomProps {
  option: ChoiceOption | undefined
  /** Who "first available" or "someone new" may turn out to be. */
  pool: PractitionerProfile[]
  /** Shown when there is nothing to choose from (e.g. a reschedule keeps its practitioner). */
  fallback: PractitionerRef | null
  programme: ProgrammeCode
}

/** The summary's "With" line for the selected option. */
function WithWhom({ option, pool, fallback, programme }: WithWhomProps) {
  const person = option?.kind === 'person' ? option.practitioner : option ? null : fallback
  if (person) {
    return (
      <span className={styles.team}>
        <PractitionerAvatar photoUrl={person.photoUrl} size="sm" />
        {person.name}
      </span>
    )
  }
  if (pool.length === 0) return <>{PROGRAMMES[programme].practitionerType}</>
  return (
    <span className={styles.team}>
      <span className={styles.avatars}>
        {pool.slice(0, 3).map((practitioner) => (
          <PractitionerAvatar key={practitioner.id} photoUrl={practitioner.photoUrl} size="sm" />
        ))}
      </span>
      <span>
        {option?.kind === 'another' ? 'Someone new' : 'First available'}
        <span className={styles.withNames}>{joinNames(pool.map((practitioner) => practitioner.name))}</span>
      </span>
    </span>
  )
}

function choiceHint(mode: Mode, setup: ChoiceSetup, noun: string) {
  const { pinned, unavailable } = setup
  if (mode.kind === 'reschedule') {
    return pinned ? `Keep ${pinned.name}, or move to someone else.` : 'Choose who you would like to see.'
  }
  if (pinned) return `You saw ${pinned.name} last time. See them again, or choose someone new.`
  const choose = `Choose a ${noun}, or take the first available time with any of them.`
  return unavailable ? `${unavailable.name}, whom you saw last time, isn't taking bookings at the moment. ${choose}` : choose
}

type Mode = { kind: 'book'; programme: ProgrammeCode } | { kind: 'reschedule'; consultation: ConsultationDetail }

interface BookingProps {
  mode: Mode
  /** Bookable practitioners of the programme (empty if the directory couldn't load). */
  team: PractitionerProfile[]
  /** Book: last time's practitioner. Reschedule: the one it's booked with. */
  anchor: PractitionerRef | null
  requested: string | null
}

function failureMessage(err: unknown) {
  const error = toApiError(err)
  if (error.kind === 'network' || error.kind === 'timeout') return "We couldn't reach HELIXA. Please check your connection."
  if (error.status === 409 || error.status === 422) return error.message
  return "We couldn't confirm that time. Please try again."
}

function Booking({ mode, team, anchor, requested }: BookingProps) {
  const navigate = useNavigate()
  const programmeCode = mode.kind === 'book' ? mode.programme : mode.consultation.programme
  const programme = PROGRAMMES[programmeCode]
  const setup = useMemo(
    () => choiceSetup({ mode: mode.kind, team, anchor, requested }),
    [mode.kind, team, anchor, requested],
  )
  const [picked, setPicked] = useState<Choice>(setup.initial)
  // Fresh directory data can drop an option; fall back to the default rather than ask for an unknown one.
  const selected = setup.options.find((option) => option.value === picked)
  const practitioner: Choice = selected ? picked : setup.initial
  const selectedOption = selected ?? setup.options.find((option) => option.value === setup.initial)
  const { state, retry } = useSlots(
    mode.kind === 'book' ? { programme: programmeCode } : { consultationId: mode.consultation.id },
    practitioner,
  )
  const [choice, setChoice] = useState<string | null>(null)
  const [zone] = useState(() => zoneLabel(new Date().toISOString()))
  const [purpose, setPurpose] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // A slot taken by someone else (or not offered by the newly chosen practitioner) disappears, and with it the choice.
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
          ? await bookConsultation({ programme: programmeCode, startsAt, practitioner, purpose: purpose.trim() || undefined })
          : await rescheduleConsultation(mode.consultation.id, { startsAt, practitioner })
      forgetConsultationsHub()
      rememberConsultation(consultation)
      navigate(consultationPath(consultation.id), { state: { notice: mode.kind === 'book' ? 'booked' : 'rescheduled' } })
    } catch (err) {
      setError(failureMessage(err))
      const code = toApiError(err).code
      if (code === 'SLOT_TAKEN' || code === 'SLOT_UNAVAILABLE' || code === 'PRACTITIONER_UNAVAILABLE') retry()
      setSubmitting(false)
    }
  }

  const backTo = mode.kind === 'book' ? ROUTES.consultations : consultationPath(mode.consultation.id)
  const choosing = setup.options.length > 1
  const chosenName = selectedOption?.kind === 'person' ? selectedOption.practitioner.name : null
  const changePractitioner = (value: Choice) => {
    setPicked(value)
    setError(null)
  }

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
          {mode.kind === 'book' ? 'Book a consultation' : 'Choose a new time'}
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          {mode.kind === 'book'
            ? `${programme.focus} Times are shown in your local time (${zone}).`
            : `Currently ${formatWhen(mode.consultation.startsAt)}. You can move it ${mode.consultation.change.reschedulesLeft} more ${
                mode.consultation.change.reschedulesLeft === 1 ? 'time' : 'times'
              }.`}
        </motion.p>
      </motion.header>

      {!choosing && setup.unavailable && (
        <Reveal>
          <Alert tone="info">
            {setup.unavailable.name}, whom you saw last time, isn't taking bookings at the moment.
          </Alert>
        </Reveal>
      )}

      <div className={styles.layout}>
        <div className={styles.main}>
        {choosing && (
          <Card accent className={styles.choiceCard} aria-labelledby="choice-title">
            <div className={styles.cardHead}>
              <h2 id="choice-title" className={styles.cardTitle}>
                Who would you like to see?
              </h2>
              <p className={styles.cardHint}>{choiceHint(mode, setup, programme.practitionerNoun)}</p>
            </div>
            <PractitionerChoice
              options={setup.options}
              value={practitioner}
              onChange={changePractitioner}
              practitionerNoun={programme.practitionerNoun}
              labelledBy="choice-title"
              disabled={submitting}
            />
          </Card>
        )}
        <Card accent={!choosing} className={styles.pickerCard} aria-labelledby="times-title">
          <h2 id="times-title" className={choosing ? styles.cardTitle : 'sr-only'}>
            {chosenName ? `Times with ${chosenName}` : 'Available times'}
          </h2>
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
              {state.code !== 'CHANGE_CUTOFF_PASSED' &&
                state.code !== 'NOT_CHANGEABLE' &&
                state.code !== 'PRACTITIONER_UNAVAILABLE' && (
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
                <p className={styles.emptyTitle}>
                  {chosenName ? `No free times with ${chosenName} just now` : 'No times available just now'}
                </p>
                <p className={styles.emptyText}>
                  {choosing
                    ? 'New times open every day. You could choose someone else above, check again soon, or contact the Concierge Desk and we will arrange one for you.'
                    : 'New times open every day. Please check again soon, or contact the Concierge Desk and we will arrange one for you.'}
                </p>
              </div>
            ))}
        </Card>
        </div>

        <aside className={styles.aside}>
          <Card className={styles.summary} aria-labelledby="summary-title">
            <h2 id="summary-title" className={styles.summaryTitle}>
              Your consultation
            </h2>
            <dl className={styles.details}>
              <div>
                <dt>With</dt>
                <dd>
                  <WithWhom
                    option={selectedOption}
                    pool={selectedOption?.kind === 'another' ? team.filter((p) => p.id !== setup.pinned?.id) : team}
                    fallback={mode.kind === 'reschedule' ? anchor : null}
                    programme={programmeCode}
                  />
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

function PageSkeleton({ label }: { label: string }) {
  return (
    <div className={styles.page} aria-busy="true" aria-label={label}>
      <Skeleton width="10rem" height="2.75rem" radius="pill" />
      <Skeleton width="20rem" height="3rem" />
      <Skeleton height="24rem" radius="lg" />
    </div>
  )
}

/** The programme's bookable team, once the directory has loaded (or failed: then nobody is offered by name). */
function useTeam(programme: ProgrammeCode | null) {
  const directory = usePractitioners().state
  const data = directory.status === 'ready' ? directory.data : null
  const team = useMemo(() => (data && programme ? bookableTeam(data, programme) : []), [data, programme])
  return { team, loading: directory.status === 'loading' }
}

function NewBooking({ programme }: { programme: ProgrammeCode }) {
  const [params] = useSearchParams()
  const { team, loading } = useTeam(programme)
  const hub = useConsultationsHub().state
  const previous =
    hub.status === 'ready' ? (hub.data.tracks.find((track) => track.programme === programme)?.previous?.practitioner ?? null) : null

  // Wait for both, so the first list of times is already for the right practitioner.
  if (loading || hub.status === 'loading') return <PageSkeleton label="Loading available times" />
  return (
    <Booking
      mode={{ kind: 'book', programme }}
      team={team}
      anchor={previous}
      requested={params.get('practitioner')}
    />
  )
}

/** Book a consultation in one programme: /consultations/book/:programme[?practitioner=<id>|another] */
export function BookConsultationPage() {
  const { programme } = useParams()
  const info = programmeFromSlug(programme)
  if (!info) return <Navigate to={ROUTES.consultations} replace />
  return <NewBooking key={info.code} programme={info.code} />
}

function MoveBooking({ consultation }: { consultation: ConsultationDetail }) {
  const { team, loading } = useTeam(consultation.programme)
  if (loading) return <PageSkeleton label="Loading available times" />
  return (
    <Booking
      mode={{ kind: 'reschedule', consultation }}
      team={team}
      anchor={consultation.practitioner}
      requested={null}
    />
  )
}

/** Move an existing consultation: /consultations/:consultationId/reschedule */
export function RescheduleConsultationPage() {
  const { consultationId = '' } = useParams()
  const { state, retry } = useConsultation(consultationId)

  if (state.status === 'loading') return <PageSkeleton label="Loading consultation" />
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
  return <MoveBooking consultation={state.data} />
}
