import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { consultationPath } from '@/config/routes'
import { fadeUp } from '@/lib/motion'
import { formatWhen } from '../../model/format'
import { PROGRAMMES } from '../../model/programmes'
import { statusChip } from '../../model/statusCopy'
import type { ConsultationSummary } from '../../model/types'
import styles from './ConsultationRow.module.css'

/** A past consultation in the hub's history list. */
export function ConsultationRow({ consultation, now }: { consultation: ConsultationSummary; now: number }) {
  const programme = PROGRAMMES[consultation.programme]
  const chip = statusChip(consultation, now)

  return (
    <motion.li variants={fadeUp}>
      <Link to={consultationPath(consultation.id)} className={styles.row}>
        <span className={styles.programme}>
          <Chip tone={programme.tone}>{programme.title}</Chip>
        </span>
        <span className={styles.main}>
          <span className={styles.when}>{formatWhen(consultation.startsAt)}</span>
          <span className={styles.meta}>
            {consultation.kind === 'FOLLOW_UP' ? 'Follow-up' : 'Initial consultation'}
            {consultation.practitioner && ` · ${consultation.practitioner.name}`}
          </span>
        </span>
        <span className={styles.status}>
          <Chip tone={chip.tone} dot>
            {chip.label}
          </Chip>
          <ArrowRight size={15} className={styles.arrow} aria-hidden />
        </span>
      </Link>
    </motion.li>
  )
}
