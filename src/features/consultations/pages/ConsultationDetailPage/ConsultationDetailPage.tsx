import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarClock, CheckCircle2, FileText, Phone, RotateCcw } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Reveal } from '@/components/motion/Reveal'
import { Alert } from '@/components/ui/Alert/Alert'
import { Button, ButtonLink } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Chip } from '@/components/ui/Chip/Chip'
import { Skeleton } from '@/components/ui/Skeleton/Skeleton'
import { consultationBookPath, consultationReschedulePath, ROUTES } from '@/config/routes'
import { cx } from '@/lib/cx'
import { fadeUp, stagger } from '@/lib/motion'
import { CancelConsultation } from '../../components/CancelConsultation/CancelConsultation'
import { JoinPanel } from '../../components/JoinPanel/JoinPanel'
import { PractitionerAvatar } from '../../components/PractitionerAvatar/PractitionerAvatar'
import { PractitionerCard } from '../../components/PractitionerCard/PractitionerCard'
import { rememberConsultation, useConsultation } from '../../hooks/useConsultation'
import { forgetConsultationsHub, useConsultationsHub } from '../../hooks/useConsultationsHub'
import { useNow } from '../../hooks/useNow'
import { usePractitioners } from '../../hooks/usePractitioners'
import { formatLongDay, formatTime, formatWhen, zoneLabel } from '../../model/format'
import { bookableTeam, followUpChoice } from '../../model/practitionerChoice'
import { PROGRAMMES } from '../../model/programmes'
import { isActive, isJoinOpen, statusChip, statusText } from '../../model/statusCopy'
import type { ConsultationDetail } from '../../model/types'
import styles from './ConsultationDetailPage.module.css'

const NOTICES: Record<string, string> = {
  booked: 'Your consultation is booked. A confirmation is on its way to your email.',
  rescheduled: 'Your consultation has moved to the new time. A confirmation is on its way to your email.',
}

function Detail({ initial }: { initial: ConsultationDetail }) {
  const location = useLocation()
  const navigate = useNavigate()
  const now = useNow(1000)
  const [consultation, setConsultation] = useState(initial)
  // A remembered copy is shown first; adopt the fresh one when it arrives, unless the guest has changed it here since.
  const [loaded, setLoaded] = useState(initial)
  const [changedHere, setChangedHere] = useState(false)
  if (loaded !== initial) {
    setLoaded(initial)
    if (!changedHere) setConsultation(initial)
  }
  const [notice, setNotice] = useState<string | null>(() => {
    const key = (location.state as { notice?: string } | null)?.notice
    return key ? (NOTICES[key] ?? null) : null
  })
  // Show the booking notice once: a refresh shouldn't repeat it.
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])

  const programme = PROGRAMMES[consultation.programme]
  const chip = statusChip(consultation, now)
  const active = isActive(consultation)
  const directory = usePractitioners().state
  const profile =
    directory.status === 'ready' ? directory.data.find((p) => p.id === consultation.practitioner?.id) : undefined
  const hub = useConsultationsHub().state
  const track = hub.status === 'ready' ? hub.data.tracks.find((t) => t.programme === consultation.programme) : undefined
  // Offered on the programme's latest completed consultation while nothing else is booked.
  const followUp =
    consultation.status === 'COMPLETED' &&
    directory.status === 'ready' &&
    track &&
    !track.active &&
    track.previous?.consultationId === consultation.id
      ? followUpChoice(bookableTeam(directory.data, consultation.programme), track.previous.practitioner)
      : null

  const onCancelled = (updated: ConsultationDetail) => {
    forgetConsultationsHub()
    rememberConsultation(updated)
    setChangedHere(true)
    setConsultation(updated)
    setNotice('Your consultation is cancelled. A confirmation is on its way to your email.')
  }

  return (
    <motion.div className={styles.page} variants={stagger(0.1, 0.05)} initial="hidden" animate="visible">
      <title>{`${programme.title} consultation · HELIXA`}</title>

      <Reveal>
        <ButtonLink to={ROUTES.consultations} variant="ghost" size="sm" iconStart={<ArrowLeft size={15} aria-hidden />}>
          Consultations
        </ButtonLink>
      </Reveal>

      <motion.header className={styles.header} variants={stagger(0.08)}>
        <motion.div className={styles.chips} variants={fadeUp}>
          <Chip tone={programme.tone}>{programme.title}</Chip>
          <Chip tone={chip.tone} dot pulse={chip.pulse}>
            {chip.label}
          </Chip>
        </motion.div>
        <motion.h1 className={styles.title} variants={fadeUp}>
          {formatLongDay(consultation.startsAt)}
          <span className={styles.titleTime}>
            {formatTime(consultation.startsAt)} {zoneLabel(consultation.startsAt)}
          </span>
        </motion.h1>
        <motion.p className={styles.lead} variants={fadeUp}>
          {statusText(consultation, now)}
        </motion.p>
      </motion.header>

      <Collapse show={Boolean(notice)}>
        <div className={styles.notice} role="status">
          <CheckCircle2 size={18} strokeWidth={1.7} className={styles.noticeIcon} aria-hidden />
          <p>{notice}</p>
        </div>
      </Collapse>

      <div className={cx(styles.layout, isJoinOpen(consultation, now) && styles.joinFirst)}>
        <div className={styles.main}>
          <Card accent className={styles.card} aria-labelledby="details-title">
            <h2 id="details-title" className="sr-only">
              Consultation details
            </h2>
            <div className={styles.practitioner}>
              <PractitionerAvatar photoUrl={consultation.practitioner?.photoUrl ?? null} size="md" />
              <div>
                <p className={styles.practitionerName}>
                  {consultation.practitioner?.name ?? 'Your HELIXA practitioner'}
                </p>
                <p className={styles.practitionerRole}>
                  {consultation.practitionerType} · {programme.title}
                </p>
              </div>
            </div>

            <dl className={styles.details}>
              <div>
                <dt>When</dt>
                <dd>{formatWhen(consultation.startsAt)}</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>{consultation.durationMinutes} minutes · video</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{consultation.kind === 'FOLLOW_UP' ? 'Follow-up consultation' : 'Initial consultation'}</dd>
              </div>
              {consultation.purpose && (
                <div className={styles.purposeRow}>
                  <dt>Your note</dt>
                  <dd>{consultation.purpose}</dd>
                </div>
              )}
              {consultation.phoneFallbackRequestedAt && (
                <div>
                  <dt>Phone</dt>
                  <dd className={styles.phone}>
                    <Phone size={13} strokeWidth={1.8} aria-hidden /> Your practitioner will call you
                  </dd>
                </div>
              )}
            </dl>

            {consultation.status === 'BOOKED' && (
              <div className={styles.changes}>
                {consultation.change.canReschedule && (
                  <ButtonLink
                    to={consultationReschedulePath(consultation.id)}
                    variant="secondary"
                    size="sm"
                    iconStart={<CalendarClock size={16} aria-hidden />}
                  >
                    Reschedule
                  </ButtonLink>
                )}
                {consultation.change.canCancel && <CancelConsultation consultation={consultation} onCancelled={onCancelled} />}
                {!consultation.change.canCancel && (
                  <p className={styles.fine}>
                    Changes within 24 hours of your consultation are arranged by the Concierge Desk.
                  </p>
                )}
                {consultation.change.canCancel && !consultation.change.canReschedule && (
                  <p className={styles.fine}>This consultation has been moved twice. The Concierge Desk can help with further changes.</p>
                )}
              </div>
            )}
          </Card>

          {consultation.outcome ? (
            <Card className={styles.card} aria-labelledby="outcome-title">
              <p className={styles.eyebrow}>
                <FileText size={14} strokeWidth={1.8} aria-hidden /> Approved {formatLongDay(consultation.outcome.approvedAt)}
              </p>
              <h2 id="outcome-title" className={styles.cardTitle}>
                Consultation notes
              </h2>
              <p className={styles.outcome}>{consultation.outcome.text}</p>
            </Card>
          ) : consultation.status === 'COMPLETED' ? (
            <Card tone="ivory" className={styles.card}>
              <h2 className={styles.cardTitle}>Consultation notes</h2>
              <p className={styles.muted}>Consultation notes are shared with you here once your practitioner has approved them.</p>
            </Card>
          ) : null}

          {followUp && (
            <Card accent className={styles.card} aria-labelledby="follow-up-title">
              <h2 id="follow-up-title" className={styles.cardTitle}>
                Book a follow-up
              </h2>
              <p className={styles.muted}>
                {followUp.others
                  ? `Continue with ${followUp.again.name}, or choose someone new for your next consultation.`
                  : `Book your next consultation with ${followUp.again.name} whenever you would like to talk again.`}
              </p>
              <div className={styles.followUpActions}>
                <ButtonLink
                  to={consultationBookPath(programme.slug, followUp.again.id)}
                  iconEnd={<ArrowRight size={16} aria-hidden />}
                >
                  Book with {followUp.again.name}
                </ButtonLink>
                {followUp.others && (
                  <ButtonLink to={consultationBookPath(programme.slug, 'another')} variant="secondary">
                    Someone new
                  </ButtonLink>
                )}
              </div>
            </Card>
          )}

          {profile && (profile.bio || profile.specialties.length > 0) && (
            <motion.div className={styles.about} variants={stagger(0.06)}>
              <PractitionerCard practitioner={profile} />
            </motion.div>
          )}

          {active && (
            <Card tone="ivory" className={styles.card} aria-labelledby="prep-title">
              <h2 id="prep-title" className={styles.cardTitle}>
                Before your consultation
              </h2>
              <ul className={styles.prep}>
                {consultation.preparation.map((item) => (
                  <li key={item}>
                    <span className={styles.prepDot} aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {(consultation.status === 'MISSED' || consultation.status === 'CANCELLED') && (
            <Reveal>
              <ButtonLink
                to={consultationBookPath(programme.slug)}
                iconEnd={<ArrowRight size={16} aria-hidden />}
              >
                Book a new time
              </ButtonLink>
            </Reveal>
          )}
        </div>

        {active && (
          <aside className={styles.aside}>
            <JoinPanel consultation={consultation} now={now} />
          </aside>
        )}
      </div>
    </motion.div>
  )
}

/** G28: one consultation, with preparation, changes and the video visit panel. */
export function ConsultationDetailPage() {
  const { consultationId = '' } = useParams()
  const { state, retry } = useConsultation(consultationId)

  if (state.status === 'loading') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Loading consultation">
        <Skeleton width="10rem" height="2.75rem" radius="pill" />
        <Skeleton width="22rem" height="3.25rem" />
        <div className={styles.layout}>
          <Skeleton height="22rem" radius="lg" />
          <Skeleton height="22rem" radius="lg" />
        </div>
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
  return <Detail key={state.data.id} initial={state.data} />
}
