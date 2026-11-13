import { motion } from 'motion/react'
import { ArrowRight, CalendarClock, Leaf, Stethoscope, Video } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import {
  consultationBookPath,
  consultationPath,
  consultationReschedulePath,
  consultationVisitPath,
} from '@/config/routes'
import { cx } from '@/lib/cx'
import { fadeUp } from '@/lib/motion'
import { countdown, formatLongDay, formatTime, zoneLabel } from '../../model/format'
import { PROGRAMMES } from '../../model/programmes'
import { isJoinOpen, statusChip, statusText } from '../../model/statusCopy'
import { PractitionerAvatar } from '../PractitionerAvatar/PractitionerAvatar'
import type { ConsultationTrack } from '../../model/types'
import styles from './ProgrammeTrackCard.module.css'

interface ProgrammeTrackCardProps {
  track: ConsultationTrack
  now: number
  /** False when no practitioner for this programme is taking bookings. */
  bookable: boolean
}

/** G27: one programme's consultation, side by side with the other programme. */
export function ProgrammeTrackCard({ track, now, bookable }: ProgrammeTrackCardProps) {
  const programme = PROGRAMMES[track.programme]
  const Icon = track.programme === 'CELLULAR_ADVANTAGE' ? Stethoscope : Leaf
  const consultation = track.active
  const chip = consultation ? statusChip(consultation, now) : null
  const joinOpen = consultation ? isJoinOpen(consultation, now) : false
  const startsIn = consultation ? countdown(consultation.startsAt, now) : null

  return (
    <motion.article
      className={cx(styles.card, styles[programme.tone])}
      variants={fadeUp}
      aria-labelledby={`${programme.slug}-title`}
    >
      <div className={styles.top}>
        <span className={styles.icon} aria-hidden>
          <Icon size={19} strokeWidth={1.5} />
        </span>
        {chip ? (
          <Chip tone={chip.tone} dot pulse={chip.pulse}>
            {chip.label}
          </Chip>
        ) : (
          <Chip tone={track.initialCompleted || !bookable ? 'neutral' : 'pending'} dot>
            {!bookable ? 'Opening soon' : track.initialCompleted ? 'No follow-up booked' : 'To be booked'}
          </Chip>
        )}
      </div>

      <div className={styles.heading}>
        <p className={styles.practitionerType}>{programme.practitionerType}</p>
        <h2 id={`${programme.slug}-title`} className={styles.title}>
          {programme.title}
        </h2>
      </div>

      {consultation ? (
        <>
          <dl className={styles.when}>
            <div>
              <dt>Date</dt>
              <dd>{formatLongDay(consultation.startsAt)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {formatTime(consultation.startsAt)} <span className={styles.zone}>{zoneLabel(consultation.startsAt)}</span>
              </dd>
            </div>
            {consultation.practitioner && (
              <div>
                <dt>With</dt>
                <dd className={styles.with}>
                  <PractitionerAvatar photoUrl={consultation.practitioner.photoUrl} size="sm" />
                  {consultation.practitioner.name}
                </dd>
              </div>
            )}
          </dl>
          <p className={styles.text}>
            {statusText(consultation, now)}
            {!joinOpen && startsIn && consultation.status === 'BOOKED' && (
              <span className={styles.countdown}>
                <CalendarClock size={13} strokeWidth={1.8} aria-hidden /> Starts {startsIn}
              </span>
            )}
          </p>
          <div className={styles.actions}>
            {joinOpen ? (
              <ButtonLink to={consultationVisitPath(consultation.id)} size="sm" iconStart={<Video size={16} aria-hidden />}>
                Join consultation
              </ButtonLink>
            ) : (
              <ButtonLink
                to={consultationPath(consultation.id)}
                variant="secondary"
                size="sm"
                iconEnd={<ArrowRight size={15} aria-hidden />}
              >
                View details
              </ButtonLink>
            )}
            {consultation.change.canReschedule && !joinOpen && (
              <ButtonLink to={consultationReschedulePath(consultation.id)} variant="ghost" size="sm">
                Reschedule
              </ButtonLink>
            )}
          </div>
        </>
      ) : (
        <>
          <p className={styles.text}>
            {!bookable
              ? `${programme.focus} Times will open here soon; the Concierge Desk can help in the meantime.`
              : track.initialCompleted
                ? 'Book a follow-up whenever you would like to talk again.'
                : `${programme.focus} 45 minutes by secure video.`}
          </p>
          {bookable && (
            <div className={styles.actions}>
              <ButtonLink
                to={consultationBookPath(programme.slug)}
                size="sm"
                iconEnd={<ArrowRight size={15} aria-hidden />}
              >
                {track.initialCompleted ? 'Book a follow-up' : 'Choose a time'}
              </ButtonLink>
            </div>
          )}
        </>
      )}
    </motion.article>
  )
}
