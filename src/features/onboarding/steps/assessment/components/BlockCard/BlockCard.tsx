import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { EASE_OUT } from '@/lib/motion'
import styles from './BlockCard.module.css'

interface BlockCardProps {
  id: string
  number: number
  title: string
  open: boolean
  onToggle: () => void
  status: { answered: number; total: number; missing: string[]; complete: boolean }
  /** One line of answers, shown when the block is folded. */
  summary: string
  /** The guest tried to continue: unfinished blocks show what is missing. */
  attempted: boolean
  /** Label of the next block, for the "Next" button at the bottom. */
  nextTitle?: string
  onNext?: () => void
  children: ReactNode
}

/** A block of questions that folds to one line (tick, progress, answers); one block is open at a time. */
export function BlockCard({ id, number, title, open, onToggle, status, summary, attempted, nextTitle, onNext, children }: BlockCardProps) {
  const state = status.complete ? 'done' : attempted && status.missing.length ? 'error' : 'todo'
  const progress = status.complete
    ? 'Done'
    : state === 'error'
      ? `${status.missing.length} still needed`
      : status.answered === status.total && status.missing.length
        ? `${status.missing.length} more ${status.missing.length === 1 ? 'detail' : 'details'} needed`
        : status.answered
        ? `${status.answered} of ${status.total} answered`
        : 'Not started'

  return (
    <Card id={`block-${id}`} className={styles.card} data-open={open || undefined} data-state={state}>
      <button type="button" className={styles.head} aria-expanded={open} aria-controls={`block-${id}-body`} onClick={onToggle}>
        <span className={styles.marker} aria-hidden>
          {status.complete ? <Check size={14} strokeWidth={2.6} /> : number}
        </span>
        <span className={styles.titles}>
          <span className={styles.title}>{title}</span>
          {!open && summary && <span className={styles.summary}>{summary}</span>}
        </span>
        <span className={styles.progress}>{progress}</span>
        <motion.span
          className={styles.chevron}
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          aria-hidden
        >
          <ChevronDown size={18} strokeWidth={1.8} />
        </motion.span>
      </button>

      <Collapse show={open}>
        <div id={`block-${id}-body`} className={styles.body}>
          {children}
          {nextTitle && onNext && (
            <div className={styles.next}>
              <Button variant="secondary" size="sm" iconEnd={<ArrowRight size={15} aria-hidden />} onClick={onNext}>
                Next: {nextTitle}
              </Button>
            </div>
          )}
        </div>
      </Collapse>
    </Card>
  )
}
