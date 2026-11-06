import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { cx } from '@/lib/cx'
import { fadeUp } from '@/lib/motion'
import type { StatusCopy } from '../../model/statusCopy'
import styles from './StatusCard.module.css'

interface StatusCardProps {
  icon: LucideIcon
  /** What the card is about, e.g. "Blood test". */
  label: string
  copy: StatusCopy
  /** Reference line(s) under the text, e.g. the laboratory order number. */
  meta?: ReactNode
  /** Link to the item's detail screen, once it exists. */
  action?: { to: string; label: string }
  className?: string
}

/** One tracked item on the dashboard: label, status chip, serif headline, plain text, reference. */
export function StatusCard({ icon: Icon, label, copy, meta, action, className }: StatusCardProps) {
  return (
    <motion.article className={cx(styles.card, className)} variants={fadeUp}>
      <div className={styles.top}>
        <span className={styles.icon} aria-hidden>
          <Icon size={18} strokeWidth={1.6} />
        </span>
        <Chip tone={copy.tone} dot>
          {copy.chip}
        </Chip>
      </div>
      <p className={styles.label}>{label}</p>
      <h3 className={styles.headline}>{copy.headline}</h3>
      <p className={styles.text}>{copy.text}</p>
      {(meta || action) && (
        <div className={styles.foot}>
          {meta && <p className={styles.meta}>{meta}</p>}
          {action && (
            <Link to={action.to} className={styles.action}>
              {action.label}
              <ArrowRight size={14} aria-hidden />
            </Link>
          )}
        </div>
      )}
    </motion.article>
  )
}
