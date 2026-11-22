import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { CircleCheck, PencilLine, type LucideIcon } from 'lucide-react'
import { Chip } from '@/components/ui/Chip/Chip'
import { fadeUp } from '@/lib/motion'
import styles from './DiagnosticCard.module.css'

interface DiagnosticCardProps {
  icon: LucideIcon
  eyebrow: string
  title: string
  rows: ReadonlyArray<{ label: string; value: string }>
  reference: string | null
  /** `ready`: saved, sent once registration is complete. `ordered`: already placed. Null: not set up yet. */
  state: 'ready' | 'ordered' | null
  editTo: string
  missingText: string
}

/** G10: one diagnostic as part of the package: what, where, its reference and an Edit link. */
export function DiagnosticCard({
  icon: Icon,
  eyebrow,
  title,
  rows,
  reference,
  state,
  editTo,
  missingText,
}: DiagnosticCardProps) {
  const id = `diagnostic-${eyebrow.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <motion.article className={styles.card} variants={fadeUp} aria-labelledby={id} data-missing={!state || undefined}>
      <header className={styles.head}>
        <span className={styles.icon} aria-hidden>
          <Icon size={18} strokeWidth={1.6} />
        </span>
        <div className={styles.heading}>
          <div className={styles.topline}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            {state === 'ready' && (
              <Chip tone="success" dot>
                Ready to request
              </Chip>
            )}
            {state === 'ordered' && (
              <Chip tone="neutral" dot>
                Ordered
              </Chip>
            )}
          </div>
          <h3 id={id} className={styles.title}>
            {title}
          </h3>
        </div>
      </header>

      {state ? (
        <dl className={styles.rows}>
          {rows.map((row) => (
            <div key={row.label} className={styles.row}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.missing}>{missingText}</p>
      )}

      <footer className={styles.foot}>
        {reference ? (
          <span className={styles.reference}>
            <CircleCheck size={13} strokeWidth={2} aria-hidden />
            Reference {reference}
          </span>
        ) : (
          <span />
        )}
        {state !== 'ordered' && (
          <Link
            to={editTo}
            className={styles.edit}
            aria-label={`${state ? 'Edit' : 'Add'} ${eyebrow.toLowerCase()} details`}
          >
            <PencilLine size={14} strokeWidth={1.8} aria-hidden />
            {state ? 'Edit' : 'Add details'}
          </Link>
        )}
      </footer>
    </motion.article>
  )
}
