import { useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { ChevronDown, CircleAlert, Info } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { Card } from '@/components/ui/Card/Card'
import { EASE_OUT } from '@/lib/motion'
import { questionIds } from '../../model/questionIds'
import styles from './QuestionCard.module.css'

/**
 * - `card`: one question per card (default).
 * - `flat`: inside a window, no frame, separated by a hairline.
 * - `compact`: an entry inside a block card (compact sections): smaller title, "Why we ask this" behind an ⓘ.
 */
export type QuestionVariant = 'card' | 'flat' | 'compact'

interface QuestionCardProps {
  questionId: string
  label: string
  hint?: string
  why?: string
  required: boolean
  /** Shown when the guest tried to continue without answering. */
  error?: string
  variant?: QuestionVariant
  /** Compact only: question and answer on one line when there is room (yes/no, short choices). */
  inline?: boolean
  /** Full-width content under the answer, e.g. the follow-up rows. */
  footer?: ReactNode
  children: ReactNode
}

/** A question (PRD G06-B): label, required/optional tag, hint, answer and "Why we ask this". */
export function QuestionCard({
  questionId,
  label,
  hint,
  why,
  required,
  error,
  variant = 'card',
  inline = false,
  footer,
  children,
}: QuestionCardProps) {
  const [whyOpen, setWhyOpen] = useState(false)
  const ids = questionIds(questionId)
  const Frame = variant === 'card' ? Card : 'section'
  const compact = variant === 'compact'

  const whyText = why && (
    <Collapse show={whyOpen}>
      <p id={ids.why} className={styles.whyText}>
        {why}
      </p>
    </Collapse>
  )

  return (
    <Frame
      id={ids.card}
      className={styles[variant]}
      data-invalid={error ? true : undefined}
      data-inline={(compact && inline) || undefined}
    >
      <div className={styles.main}>
        <div className={styles.lead}>
          <div className={styles.header}>
            <h3 id={ids.label} className={styles.label}>
              {label}
            </h3>
            {compact && why && (
              <button
                type="button"
                className={styles.info}
                aria-expanded={whyOpen}
                aria-controls={ids.why}
                aria-label="Why we ask this"
                title="Why we ask this"
                onClick={() => setWhyOpen((v) => !v)}
              >
                <Info size={15} strokeWidth={1.8} aria-hidden />
              </button>
            )}
            <span className={styles.tag} data-required={required || undefined}>
              {required ? 'Required' : 'Optional'}
            </span>
          </div>

          {hint && (
            <p id={ids.hint} className={styles.hint}>
              {hint}
            </p>
          )}
          {compact && whyText}
        </div>

        <div className={styles.control}>{children}</div>
      </div>

      {footer}

      <Collapse show={Boolean(error)}>
        <p id={ids.error} className={styles.error} role="alert">
          <CircleAlert size={14} aria-hidden />
          {error}
        </p>
      </Collapse>

      {why && !compact && (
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
          {whyText}
        </div>
      )}
    </Frame>
  )
}
