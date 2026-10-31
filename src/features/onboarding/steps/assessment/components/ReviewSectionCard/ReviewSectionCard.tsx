import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, CircleAlert, Lock } from 'lucide-react'
import { Card } from '@/components/ui/Card/Card'
import type { SectionReview, SectionStatus } from '../../model/review'
import { sectionPath } from '../../model/sections'
import styles from './ReviewSectionCard.module.css'

const STATUS_TEXT: Record<SectionStatus, string> = {
  complete: 'Completed',
  missing: 'Missing required answer',
  'optional-complete': 'Optional section completed',
  'optional-empty': 'Optional · not answered',
  'not-started': 'Not started',
}

interface ReviewSectionCardProps {
  review: SectionReview
  number: number
}

/** One section on the review page (G06-E): status, a few answers, and a way back to edit. */
export function ReviewSectionCard({ review, number }: ReviewSectionCardProps) {
  const { section, status, missing, highlights } = review
  const needsAction = status === 'missing' || status === 'not-started'
  const statusText = status === 'missing' && missing > 1 ? `${missing} required answers missing` : STATUS_TEXT[status]

  return (
    <Card
      id={`review-${section.id}`}
      className={styles.card}
      data-status={status}
      aria-labelledby={`review-${section.id}-title`}
    >
      <div className={styles.header}>
        <p className={styles.number}>{String(number).padStart(2, '0')}</p>
        <span className={styles.status} data-status={status}>
          {needsAction ? (
            <CircleAlert size={12} strokeWidth={2.2} aria-hidden />
          ) : (
            <Check size={12} strokeWidth={2.6} aria-hidden />
          )}
          {statusText}
        </span>
      </div>

      <h3 id={`review-${section.id}-title`} className={styles.title}>
        {section.title}
        {section.sensitive && (
          <span className={styles.private}>
            <Lock size={10} strokeWidth={2.4} aria-hidden /> Private
          </span>
        )}
      </h3>

      {section.sensitive ? (
        <p className={styles.note}>Your answers are kept confidential and are not shown here.</p>
      ) : highlights.length > 0 ? (
        <ul className={styles.highlights}>
          {highlights.map((text, index) => (
            <li key={index}>{text}</li>
          ))}
        </ul>
      ) : (
        <p className={styles.note}>{status === 'not-started' ? 'No answers yet.' : 'Your answers are saved.'}</p>
      )}

      <Link to={sectionPath(section.id)} className={styles.edit} data-action={needsAction || undefined}>
        {needsAction ? 'Complete section' : 'Edit section'}
        <ArrowUpRight size={14} strokeWidth={2} aria-hidden />
        <span className="sr-only">: {section.title}</span>
      </Link>
    </Card>
  )
}
