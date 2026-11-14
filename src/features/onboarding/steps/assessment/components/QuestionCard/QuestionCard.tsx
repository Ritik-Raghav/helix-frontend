import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, CircleAlert } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Card } from '@/components/ui/Card/Card'
import { EASE_OUT } from '@/lib/motion'
import { questionIds } from '../../model/questionIds'
import styles from './QuestionCard.module.css'

interface QuestionCardProps {
  questionId: string
  label: string
  hint?: string
  why?: string
  required: boolean
  /** Shown when the guest tried to continue without answering. */
  error?: string
  /** Inside a window: no card frame, separated by a hairline. */
  flat?: boolean
  children: ReactNode
}

/** One question per card (PRD G06-B): label, required/optional tag, hint, "Why we ask this". */
export function QuestionCard({ questionId, label, hint, why, required, error, flat = false, children }: QuestionCardProps) {
  const [whyOpen, setWhyOpen] = useState(false)
  const ids = questionIds(questionId)
  const Frame = flat ? 'section' : Card

  return (
    <Frame id={ids.card} className={flat ? styles.flat : styles.card} data-invalid={error ? true : undefined}>
      <div className={styles.header}>
        <h3 id={ids.label} className={styles.label}>
          {label}
        </h3>
        <span className={styles.tag} data-required={required || undefined}>
          {required ? 'Required' : 'Optional'}
        </span>
      </div>

      {hint && (
        <p id={ids.hint} className={styles.hint}>
          {hint}
        </p>
      )}

      <div className={styles.control}>{children}</div>

      <Collapse show={Boolean(error)}>
        <p id={ids.error} className={styles.error} role="alert">
          <CircleAlert size={14} aria-hidden />
          {error}
        </p>
      </Collapse>

      {why && (
        <div className={styles.why}>
          <button
            type="button"
            className={styles.whyToggle}
            aria-expanded={whyOpen}
            aria-controls={ids.why}
            onClick={() => setWhyOpen((v) => !v)}
          >
            Why we ask this
            <motion.span
              className={styles.chevron}
              animate={{ rotate: whyOpen ? 180 : 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              aria-hidden
            >
              <ChevronDown size={14} />
            </motion.span>
          </button>
          <Collapse show={whyOpen}>
            <p id={ids.why} className={styles.whyText}>
              {why}
            </p>
          </Collapse>
        </div>
      )}
    </Frame>
  )
}
