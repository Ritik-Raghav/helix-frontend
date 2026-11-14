import { motion } from 'motion/react'
import { ChevronDown, CircleAlert, CircleCheck, PencilLine } from 'lucide-react'
import { Collapse } from '@/components/motion/Collapse'
import { EASE_OUT } from '@/lib/motion'
import { useAssessment } from '../../hooks/useAssessment'
import { followUpProgress, visibleFollowUps, type FollowUpGroup } from '../../model/followUps'
import { QuestionRenderer } from '../QuestionRenderer/QuestionRenderer'
import styles from './FollowUpPanels.module.css'

interface FollowUpPanelsProps {
  groups: FollowUpGroup[]
  openKeys: ReadonlySet<string>
  onToggle: (key: string) => void
  /** The guest tried to continue: unfinished panels open and show what is missing. */
  attempted: boolean
}

/** Follow-up questions shown inline under the answer, each group folding to one summary line. */
export function FollowUpPanels({ groups, openKeys, onToggle, attempted }: FollowUpPanelsProps) {
  const { answers } = useAssessment()
  if (!groups.length) return null

  return (
    <div className={styles.panels}>
      {groups.map((group) => {
        const { total, answered, missing } = followUpProgress(group, answers)
        const complete = missing.length === 0 && answered > 0
        const state = complete ? 'done' : attempted && missing.length ? 'error' : 'todo'
        const open = openKeys.has(group.key) || state === 'error'
        const Icon = state === 'done' ? CircleCheck : state === 'error' ? CircleAlert : PencilLine
        const bodyId = `followup-${group.key.replace(/[^a-z0-9]/gi, '-')}`
        return (
          <section key={group.key} className={styles.panel} data-state={state} data-open={open || undefined}>
            <button type="button" className={styles.head} aria-expanded={open} aria-controls={bodyId} onClick={() => onToggle(group.key)}>
              <Icon size={16} strokeWidth={1.8} className={styles.icon} aria-hidden />
              <span className={styles.label}>{group.kind === 'answer' ? `If ${group.rowLabel.toLowerCase()}` : group.rowLabel}</span>
              <span className={styles.status}>
                {complete
                  ? `${answered} of ${total} answered`
                  : missing.length
                    ? state === 'error'
                      ? 'Details needed'
                      : 'A few details'
                    : 'Optional details'}
              </span>
              <motion.span
                className={styles.chevron}
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                aria-hidden
              >
                <ChevronDown size={16} strokeWidth={1.8} />
              </motion.span>
            </button>
            <Collapse show={open}>
              <div id={bodyId} className={styles.body}>
                {visibleFollowUps(group, answers).map((question) => (
                  <QuestionRenderer
                    key={question.id}
                    question={question}
                    variant="compact"
                    showError={attempted && missing.includes(question.id)}
                  />
                ))}
              </div>
            </Collapse>
          </section>
        )
      })}
    </div>
  )
}
