import { motion } from 'motion/react'
import { ArrowRight, CalendarClock } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { programmePath } from '@/config/routes'
import { PractitionerAvatar } from '@/features/consultations/components/PractitionerAvatar/PractitionerAvatar'
import { cx } from '@/lib/cx'
import { fadeUp } from '@/lib/motion'
import { formatDate, formatDayTime, PROGRAMME_LOOK, PROGRAMME_STATUS } from '../../model/content'
import type { ProgrammeCard } from '../../model/types'
import styles from './ProgrammeSummaryCard.module.css'

/** G30: one of the two programmes every guest has (BR-02), in its programme colour. */
export function ProgrammeSummaryCard({ programme }: { programme: ProgrammeCard }) {
  const look = PROGRAMME_LOOK[programme.type]
  const status = PROGRAMME_STATUS[programme.status] ?? PROGRAMME_STATUS.awaiting_review
  const Icon = look.icon

  return (
    <motion.article className={cx(styles.card, styles[look.tone])} variants={fadeUp} aria-labelledby={`${look.slug}-name`}>
      <div className={styles.top}>
        <span className={styles.icon} aria-hidden>
          <Icon size={20} strokeWidth={1.5} />
        </span>
        <Chip tone={status.tone} dot>
          {status.label}
        </Chip>
      </div>
      <div>
        <p className={styles.lead}>{look.practitionerType}</p>
        <h2 id={`${look.slug}-name`} className={styles.name}>
          {look.title}
        </h2>
      </div>
      <ul className={styles.goals} aria-label={`${look.title} focus areas`}>
        {programme.goals.map((goal) => (
          <li key={goal}>{goal}</li>
        ))}
      </ul>

      <dl className={styles.facts}>
        <div>
          <dt>With</dt>
          <dd>
            {programme.practitioner ? (
              <span className={styles.person}>
                <PractitionerAvatar photoUrl={programme.practitioner.photoUrl} size="sm" />
                {programme.practitioner.name}
              </span>
            ) : (
              'Assigned at your first consultation'
            )}
          </dd>
        </div>
        <div>
          <dt>Next consultation</dt>
          <dd>
            {programme.nextConsultation ? (
              <span className={styles.person}>
                <CalendarClock size={14} strokeWidth={1.8} aria-hidden />
                {formatDayTime(programme.nextConsultation.startsAt)}
              </span>
            ) : (
              'None booked'
            )}
          </dd>
        </div>
        {programme.nextReviewAt && (
          <div>
            <dt>Next review</dt>
            <dd>{formatDate(programme.nextReviewAt)}</dd>
          </div>
        )}
      </dl>

      <p className={styles.note}>{status.text}</p>

      <div className={styles.actions}>
        <ButtonLink to={programmePath(look.slug)} size="sm" variant="secondary" iconEnd={<ArrowRight size={15} aria-hidden />}>
          Open programme
        </ButtonLink>
      </div>
    </motion.article>
  )
}
