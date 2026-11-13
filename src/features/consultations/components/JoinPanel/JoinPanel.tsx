import { motion } from 'motion/react'
import { Lock, Video } from 'lucide-react'
import { ButtonLink, Button } from '@/components/ui/Button/Button'
import { Chip } from '@/components/ui/Chip/Chip'
import { consultationVisitPath } from '@/config/routes'
import { fadeUp } from '@/lib/motion'
import { countdown, formatTime } from '../../model/format'
import { isJoinOpen } from '../../model/statusCopy'
import type { ConsultationDetail } from '../../model/types'
import { DeviceCheck } from '../DeviceCheck/DeviceCheck'
import styles from './JoinPanel.module.css'

/** G28 right-hand panel: device check and the Join button, which opens 10 minutes before the start. */
export function JoinPanel({ consultation, now }: { consultation: ConsultationDetail; now: number }) {
  const open = isJoinOpen(consultation, now)
  const opensIn = countdown(consultation.join.opensAt, now)
  const name = consultation.practitioner?.name ?? 'Your practitioner'

  return (
    <motion.section className={styles.panel} variants={fadeUp} aria-labelledby="visit-title">
      <div className={styles.head}>
        <h2 id="visit-title" className={styles.title}>
          Your video visit
        </h2>
        {open ? (
          <Chip tone="gold" dot pulse>
            Open now
          </Chip>
        ) : (
          <Chip tone="neutral" dot>
            Opens {formatTime(consultation.join.opensAt)}
          </Chip>
        )}
      </div>

      <p className={styles.lead}>
        {open
          ? `${name} will admit you from the waiting room.`
          : `You can join from 10 minutes before the start${opensIn ? `, ${opensIn}` : ''}.`}
      </p>

      <DeviceCheck />

      {open ? (
        <ButtonLink to={consultationVisitPath(consultation.id)} fullWidth iconStart={<Video size={17} aria-hidden />}>
          Join visit
        </ButtonLink>
      ) : (
        <Button fullWidth disabled iconStart={<Video size={17} aria-hidden />}>
          Join visit
        </Button>
      )}

      <p className={styles.secure}>
        <Lock size={12} strokeWidth={2} aria-hidden />
        Private, encrypted video in your browser. Nothing to install.
      </p>
    </motion.section>
  )
}
