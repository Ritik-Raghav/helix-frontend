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
import type { FollowUpChoice } from '../../model/practitionerChoice'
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
  /** True when more than one practitioner takes bookings, so the guest can choose. */
  choosable: boolean
  /** After a completed consultation: book with the same practitioner again, or someone new. */
  followUp: FollowUpChoice | null
}

/** G27: one programme's consultation, side by side with the other programme. */
export function ProgrammeTrackCard({ track, now, bookable, choosable, followUp }: ProgrammeTrackCardProps) {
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
      ) : followUp ? (
        <>
          <div className={styles.again}>
            <PractitionerAvatar photoUrl={followUp.again.photoUrl} size="md" />
            <p className={styles.againText}>
              You saw <strong className={styles.name}>{followUp.again.name}</strong> last time.{' '}
              {followUp.others ? 'See them again, or choose someone new.' : 'Book a follow-up whenever you would like to talk again.'}
            </p>
          </div>
          <div className={styles.actions}>
            <ButtonLink
              to={consultationBookPath(programme.slug, followUp.again.id)}
              size="sm"
              iconEnd={<ArrowRight size={15} aria-hidden />}
            >
              Book with {followUp.again.name}
            </ButtonLink>
            {followUp.others && (
              <ButtonLink to={consultationBookPath(programme.slug, 'another')} variant="ghost" size="sm">
                Someone new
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
                : `${programme.focus} 45 minutes by secure video.${
                    choosable ? ` Choose your ${programme.practitionerNoun}, or the first available.` : ''
                  }`}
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
